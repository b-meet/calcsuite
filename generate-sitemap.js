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

const PUBLIC_SITEMAP_PATH = path.resolve(__dirname, 'public/sitemap.xml');
const PUBLIC_URLS_TXT_PATH = path.resolve(__dirname, 'public/urls.txt');
const PUBLIC_ROBOTS_PATH = path.resolve(__dirname, 'public/robots.txt');
const PUBLIC_REDIRECTS_PATH = path.resolve(__dirname, 'public/_redirects');

const DIST_SITEMAP_PATH = path.resolve(__dirname, 'dist/sitemap.xml');
const DIST_URLS_TXT_PATH = path.resolve(__dirname, 'dist/urls.txt');
const DIST_ROBOTS_PATH = path.resolve(__dirname, 'dist/robots.txt');
const DIST_REDIRECTS_PATH = path.resolve(__dirname, 'dist/_redirects');

const DOMAIN = 'https://calcsuite.in';
// Today's date on every build would teach Google to ignore <lastmod>.
const LASTMOD = readFile(CONTENT_DATES_PATH).match(/CONTENT_UPDATED = '(\d{4}-\d{2}-\d{2})'/)[1];

const STATIC_ROUTES = [
    { path: '/', priority: 1.0, changefreq: 'daily' },
    { path: '/terms', priority: 0.3, changefreq: 'monthly' },
    { path: '/privacy', priority: 0.3, changefreq: 'monthly' },
    { path: '/about', priority: 0.5, changefreq: 'monthly' },
    { path: '/editorial-policy', priority: 0.5, changefreq: 'monthly' },
    { path: '/contact', priority: 0.5, changefreq: 'monthly' },
    { path: '/widget-generator', priority: 0.6, changefreq: 'monthly' },
    { path: '/directory', priority: 0.9, changefreq: 'weekly' },
    { path: '/resources', priority: 0.9, changefreq: 'weekly' },
    { path: '/brain-training', priority: 0.7, changefreq: 'weekly' },
    { path: '/brain-training/kenken', priority: 0.7, changefreq: 'weekly' },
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
    // Homepage gets no trailing slash (DOMAIN already ends without one)
    if (!normalized) {
        return DOMAIN;
    }
    // All other URLs get trailing slash to match canonical URLs in SEO.tsx
    return `${DOMAIN}${normalized}/`;
}

function addUrl(routeMap, { path: routePath, priority, changefreq }) {
    const normalizedPath = normalizePath(routePath);

    if (routeMap.has(normalizedPath)) {
        return;
    }

    routeMap.set(normalizedPath, {
        path: normalizedPath,
        loc: toAbsoluteUrl(normalizedPath),
        priority: priority.toFixed(1),
        changefreq,
        lastmod: LASTMOD,
    });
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

/** links.ts has no imports, so bundling it alone gives a module Node can load. */
async function loadToolLinks() {
    const outfile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'calcsuite-')), 'links.mjs');
    await build({ entryPoints: [TOOL_LINKS_PATH], outfile, bundle: true, format: 'esm', platform: 'node', logLevel: 'error' });
    const module = await import(pathToFileURL(outfile).href);
    fs.rmSync(path.dirname(outfile), { recursive: true, force: true });
    return module;
}

function extractIds(filePath) {
    const content = readFile(filePath);
    const matches = content.matchAll(/^\s*id:\s*'([^']+)'/gm);
    return Array.from(new Set(Array.from(matches, (match) => match[1])));
}

function buildSitemapXml(urls) {
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map(
            (url) => `    <url>\n        <loc>${url.loc}</loc>\n        <lastmod>${url.lastmod}</lastmod>\n        <changefreq>${url.changefreq}</changefreq>\n        <priority>${url.priority}</priority>\n    </url>`
        )
        .join('\n')}\n</urlset>\n`;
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

    const routeMap = new Map();
    for (const route of STATIC_ROUTES) {
        addUrl(routeMap, route);
    }

    const { categories, calculatorIds, scenarioRoutes } = extractRegistryData();
    for (const category of categories) {
        addUrl(routeMap, {
            path: `/category/${category}`,
            priority: 0.8,
            changefreq: 'weekly',
        });
    }

    for (const calculatorId of calculatorIds) {
        addUrl(routeMap, {
            path: `/calculator/${calculatorId}`,
            priority: ['india-gst', 'india-emi', 'sip', 'india-tax'].includes(calculatorId) ? 1.0 : 0.7,
            changefreq: 'weekly',
        });
    }

    for (const { calcId, scenarioId } of scenarioRoutes) {
        const scenarioPath = calcId === 'india-salary'
            ? `/salary/${scenarioId}`
            : `/calculator/${calcId}/${scenarioId}`;

        addUrl(routeMap, {
            path: scenarioPath,
            priority: calcId === 'india-salary' ? 0.95 : 0.75,
            changefreq: 'weekly',
        });
    }

    const { TOOL_CATEGORIES, TOOL_REDIRECTS, toolPath } = await loadToolLinks();
    const toolRoutes = Object.entries(TOOL_CATEGORIES).flatMap(([category, { tools }]) => Object.keys(tools).map((slug) => toolPath(category, slug)));
    for (const toolRoute of toolRoutes) {
        addUrl(routeMap, {
            path: toolRoute,
            priority: 0.8,
            changefreq: 'weekly',
        });
    }

    for (const resourceId of extractIds(BLOG_POSTS_PATH)) {
        addUrl(routeMap, {
            path: `/resources/${resourceId}`,
            priority: 0.9,
            changefreq: 'monthly',
        });
    }

    for (const alternativeId of extractIds(ALTERNATIVES_PATH)) {
        addUrl(routeMap, {
            path: `/alternatives/${alternativeId}`,
            priority: 0.8,
            changefreq: 'monthly',
        });
    }

    const urls = Array.from(routeMap.values()).sort((a, b) => a.path.localeCompare(b.path));

    const sitemapContent = buildSitemapXml(urls);
    const urlsContent = `${urls.map((url) => url.loc).join('\n')}\n`;
    const robotsContent = `User-agent: *\nAllow: /\nSitemap: ${DOMAIN}/sitemap.xml\n`;
    const redirectsContent = buildRedirects(TOOL_REDIRECTS, categories);

    writeFileSync(PUBLIC_SITEMAP_PATH, sitemapContent);
    writeFileSync(PUBLIC_URLS_TXT_PATH, urlsContent);
    writeFileSync(PUBLIC_ROBOTS_PATH, robotsContent);
    writeFileSync(PUBLIC_REDIRECTS_PATH, redirectsContent);

    syncToDistIfPresent(DIST_SITEMAP_PATH, sitemapContent);
    syncToDistIfPresent(DIST_URLS_TXT_PATH, urlsContent);
    syncToDistIfPresent(DIST_ROBOTS_PATH, robotsContent);
    syncToDistIfPresent(DIST_REDIRECTS_PATH, redirectsContent);

    console.log(`Generated ${urls.length} indexable routes.`);
    console.log(`Sitemap: ${PUBLIC_SITEMAP_PATH}`);
    console.log(`Redirects: ${PUBLIC_REDIRECTS_PATH}`);
}

await generateSitemap();
