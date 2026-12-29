/**
 * True while the build saves each page as HTML. Anything that pops up must stay out
 * of that HTML: it would show before the page's code has loaded, with dead buttons.
 */
export const isPrerender = navigator.userAgent === 'ReactSnap';
