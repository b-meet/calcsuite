import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import os from 'os';
import { build } from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REGISTRY_PATH = path.resolve(__dirname, 'src/calculators/registry.tsx');
const TOOL_LINKS_PATH = path.resolve(__dirname, 'src/tools/links.ts');
const CONTENT_DATES_PATH = path.resolve(__dirname, 'src/config/contentDates.ts');
const BLOG_POSTS_PATH = path.resolve(__dirname, 'src/constants/blogPosts.ts');
const ALTERNATIVES_PATH = path.resolve(__dirname, 'src/content/alternatives/data.tsx');

const PUBLIC_URLS_TXT_PATH = path.resolve(__dirname, 'public/urls.txt');
const PUBLIC_ROBOTS_PATH = path.resolve(__dirname, 'public/robots.txt');
const PUBLIC_REDIRECTS_PATH = path.resolve(__dirname, 'public/_redirects');

const DIST_URLS_TXT_PATH = path.resolve(__dirname, 'dist/urls.txt');
const DIST_ROBOTS_PATH = path.resolve(__dirname, 'dist/robots.txt');
const DIST_REDIRECTS_PATH = path.resolve(__dirname, 'dist/_redirects');

const DOMAIN = 'https://calcsuite.in';

const STATIC_ROUTES = [
    '/',
    '/terms',
    '/privacy',
    '/about',
    '/editorial-policy',
    '/contact',
    '/widget-generator',
    '/directory',
    '/resources',
    '/brain-training',
    '/brain-training/kenken',
    '/brain-training/sudoku',
    '/brain-training/futoshiki',
    '/brain-training/skyscrapers',
    '/brain-training/binary-puzzle',
];

function readFile(filePath) {
    return fs.readFileSync(filePath, 'utf8');
}

function normalizePath(routePath) {
    if (!routePath || routePath === '/') {
        return '';
    }

    const withLeadingSlash = routePath.startsWith('/') ? routePath : `/${routePath}`;
    return withLeadingSlash.replace(/\/+$/, '');
}

function toAbsoluteUrl(routePath) {
    const normalized = normalizePath(routePath);
    // Every URL, the homepage included, ends in a slash to match the canonical URLs in SEO.tsx
    return `${DOMAIN}${normalized}/`;
}

/** `section` is the sitemap file the page goes in. */
function addUrl(routeMap, section, routePath, lastmod) {
    const normalizedPath = normalizePath(routePath);

    if (routeMap.has(normalizedPath)) {
        return;
    }

    routeMap.set(normalizedPath, { path: normalizedPath, loc: toAbsoluteUrl(normalizedPath), section, lastmod });
}

function extractRegistryData() {
    const content = readFile(REGISTRY_PATH);
    const lines = content.split(/\r?\n/);
    const categories = new Set();
    const calculatorIds = new Set();
    const scenarioRoutes = [];
    let currentCalculatorId = null;
    let inScenarios = false;

    for (const rawLine of lines) {
        const line = rawLine.trim();
        const categoryMatch = line.match(/^category:\s*'([^']+)'/);
        if (categoryMatch) {
            categories.add(categoryMatch[1]);
        }

        if (line.startsWith('scenarios: [')) {
            inScenarios = true;
            continue;
        }

        if (inScenarios && (line === '],' || line === ']')) {
            inScenarios = false;
            continue;
        }

        const idMatch = line.match(/^id:\s*'([^']+)'/);
        if (!idMatch) {
            continue;
        }

        if (inScenarios && currentCalculatorId) {
            scenarioRoutes.push({ calcId: currentCalculatorId, scenarioId: idMatch[1] });
            continue;
        }

        currentCalculatorId = idMatch[1];
        calculatorIds.add(currentCalculatorId);
    }

    return {
        categories: Array.from(categories),
        calculatorIds: Array.from(calculatorIds),
        scenarioRoutes,
    };
}

/** For .ts files without imports: bundling one alone gives a module Node can load. */
async function loadTypeScript(entryPoint) {
    const outfile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'calcsuite-')), 'module.mjs');
    await build({ entryPoints: [entryPoint], outfile, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
    const module = await import(pathToFileURL(outfile).href);
    fs.rmSync(path.dirname(outfile), { recursive: true, force: true });
    return module;
}

function extractIds(filePath) {
    const content = readFile(filePath);
    const matches = content.matchAll(/^\s*id:\s*'([^']+)'/gm);
    return Array.from(new Set(Array.from(matches, (match) => match[1])));
}

/** Each article's own date: `updated` if its text was corrected, otherwise `date`. */
function extractPosts() {
    return readFile(BLOG_POSTS_PATH).split(/^        id: '/m).slice(1).map((block) => {
        const date = (block.match(/^        updated: "([^"]+)"/m) ?? block.match(/^        date: "([^"]+)"/m))[1];
        return { id: block.slice(0, block.indexOf("'")), lastmod: new Date(`${date} 12:00 UTC`).toISOString().slice(0, 10) };
    });
}

const XML_HEAD = '<?xml version="1.0" encoding="UTF-8"?>';
const SITEMAP_NS = 'xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"';

/** No <priority> or <changefreq>: Google ignores both. */
function buildSitemapXml(urls) {
    return `${XML_HEAD}\n<urlset ${SITEMAP_NS}>\n${urls
        .map((url) => `    <url>\n        <loc>${url.loc}</loc>\n        <lastmod>${url.lastmod}</lastmod>\n    </url>`)
        .join('\n')}\n</urlset>\n`;
}

/**
 * /sitemap.xml lists one file per section. Search Console can filter its page
 * indexing report by sitemap, so this shows which section Google is skipping.
 */
function buildSitemaps(urls) {
    const files = [...new Set(urls.map((url) => url.section))].map((section) => {
        const entries = urls.filter((url) => url.section === section);
        return {
            name: `sitemap-${section}.xml`,
            lastmod: entries.map((entry) => entry.lastmod).sort().at(-1),
            content: buildSitemapXml(entries),
        };
    });
    const index = `${XML_HEAD}\n<sitemapindex ${SITEMAP_NS}>\n${files
        .map((file) => `    <sitemap>\n        <loc>${DOMAIN}/${file.name}</loc>\n        <lastmod>${file.lastmod}</lastmod>\n    </sitemap>`)
        .join('\n')}\n</sitemapindex>\n`;

    return [{ name: 'sitemap.xml', content: index }, ...files];
}

/**
 * Cloudflare Pages reads this file. It accepts `source destination code`, with
 * 301/302 for redirects, and skips lines it can't parse. It has no "301!" form
 * (that is Netlify's), which is why the old rules here never ran.
 *
 * Pages are prerendered to real files, so no 200 rewrites: Cloudflare applies a
 * rule even when a file exists, and would serve the homepage for every URL.
 * Unknown paths get dist/404.html with a real 404 status by default.
 */
function buildRedirects(toolRedirects, categories) {
    const moved = {
        '/alternatives': '/resources/',
        '/tools': '/directory/',
        '/salary': '/calculator/india-salary/',
        '/category/basic': '/category/math/',
        '/calculator/basic': '/calculator/basic-math/',
        '/calculator/converter': '/calculator/unit-converter/',
        '/calculator/date-diff': '/calculator/date-calculator/',
        '/calculator/emi': '/calculator/india-emi/',
        ...Object.fromEntries(categories.map((id) => [`/calculator/${id}`, `/category/${id}/`])),
        ...Object.fromEntries(Object.entries(toolRedirects).map(([from, to]) => [`/tools/${from}`, `/calculator/${to}/`])),
    };

    return [
        ...Object.entries(moved).flatMap(([from, to]) => [`${from} ${to} 301`, `${from}/ ${to} 301`]),
        // Rules with placeholders have to come after the fixed ones.
        '/calculator/india-salary/:scenario /salary/:scenario/ 301',
        '/calculator/india-salary/:scenario/ /salary/:scenario/ 301',
        '',
    ].join('\n');
}

function writeFileSync(targetPath, content) {
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, content);
}

function syncToDistIfPresent(targetPath, content) {
    const distDir = path.resolve(__dirname, 'dist');
    if (!fs.existsSync(distDir)) {
        return;
    }

    writeFileSync(targetPath, content);
}

async function generateSitemap() {
    console.log('Starting sitemap and route manifest generation...');

    const { updatedOn } = await loadTypeScript(CONTENT_DATES_PATH);
    const { TOOL_CATEGORIES, TOOL_REDIRECTS, toolPath } = await loadTypeScript(TOOL_LINKS_PATH);
    const { categories, calculatorIds, scenarioRoutes } = extractRegistryData();

    const routeMap = new Map();
    const add = (section, routePath, lastmod = updatedOn(`${normalizePath(routePath)}/`)) => addUrl(routeMap, section, routePath, lastmod);

    STATIC_ROUTES.forEach((route) => add('pages', route));
    categories.forEach((category) => add('pages', `/category/${category}`));
    calculatorIds.forEach((id) => add('calculators', `/calculator/${id}`));

    for (const { calcId, scenarioId } of scenarioRoutes) {
        if (calcId === 'india-salary') add('salary', `/salary/${scenarioId}`);
        else add('calculators', `/calculator/${calcId}/${scenarioId}`);
    }

    for (const [category, { tools }] of Object.entries(TOOL_CATEGORIES)) {
        Object.keys(tools).forEach((slug) => add('tools', toolPath(category, slug)));
    }

    extractPosts().forEach((post) => add('guides', `/resources/${post.id}`, post.lastmod));
    extractIds(ALTERNATIVES_PATH).forEach((id) => add('guides', `/alternatives/${id}`));

    const urls = Array.from(routeMap.values()).sort((a, b) => a.path.localeCompare(b.path));

    const sitemaps = buildSitemaps(urls);
    const urlsContent = `${urls.map((url) => url.loc).join('\n')}\n`;
    const robotsContent = `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`;
    const redirectsContent = buildRedirects(TOOL_REDIRECTS, categories);

    for (const { name, content } of sitemaps) {
        writeFileSync(path.resolve(__dirname, 'public', name), content);
        syncToDistIfPresent(path.resolve(__dirname, 'dist', name), content);
    }
    writeFileSync(PUBLIC_URLS_TXT_PATH, urlsContent);
    writeFileSync(PUBLIC_ROBOTS_PATH, robotsContent);
    writeFileSync(PUBLIC_REDIRECTS_PATH, redirectsContent);

    syncToDistIfPresent(DIST_URLS_TXT_PATH, urlsContent);
    syncToDistIfPresent(DIST_ROBOTS_PATH, robotsContent);
    syncToDistIfPresent(DIST_REDIRECTS_PATH, redirectsContent);

    console.log(`Generated ${urls.length} indexable routes.`);
    console.log(`Sitemaps: ${sitemaps.map((sitemap) => sitemap.name).join(', ')}`);
    console.log(`Redirects: ${PUBLIC_REDIRECTS_PATH}`);
}

await generateSitemap();
