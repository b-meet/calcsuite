/**
 * When pages last really changed. Feeds the structured data and the sitemap's
 * <lastmod>. Google only trusts <lastmod> while it matches the page, so change
 * these by hand when formulas, rates or text change, never on every build.
 *
 * Articles are not listed here: they carry `date` and `updated` in blogPosts.ts.
 * This file must not import anything: generate-sitemap.js loads it on its own.
 */
export const CONTENT_UPDATED = '2026-12-29';

/** Pages that did not change with the rest. When one page is edited, give it its own date here. */
const PAGE_UPDATED: Record<string, string> = {
    '/terms/': '2026-03-24',
};

export const updatedOn = (path: string): string => PAGE_UPDATED[path] ?? CONTENT_UPDATED;
