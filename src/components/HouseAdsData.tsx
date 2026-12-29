import { Layout, MessageSquareHeart, Brain, ShieldCheck, LineChart, GraduationCap, ImageDown } from 'lucide-react';

export interface HousePromoDef {
    id: string;
    brand: string;
    title: string;
    subtitle: string;
    ctaText: string;
    link: string;
    icon: typeof Layout;
    /** Used in place of the icon when set. */
    logo?: string;
    color: string;
}

/*
 * Copy rules for these: say what the product does for the reader. No price, no
 * "free", and no statistic that isn't sourced on the page it links to.
 */
export const JSM_PROMOS: HousePromoDef[] = [
    {
        id: 'jsm-score',
        brand: 'Job Security Meter',
        title: 'How exposed is your job to AI?',
        subtitle: 'Get a score for your exact role, what is driving it, and the skills that move it.',
        ctaText: 'Check my role',
        link: 'https://jobsecuritymeter.com',
        icon: ShieldCheck,
        logo: '/jsm-logo.png',
        color: 'from-emerald-600 to-teal-700',
    },
    {
        id: 'jsm-resume',
        brand: 'Job Security Meter',
        title: 'Applying for something better paid?',
        subtitle: 'See what your resume is missing for the role before a recruiter does.',
        ctaText: 'Check my resume',
        link: 'https://jobsecuritymeter.com',
        icon: ShieldCheck,
        logo: '/jsm-logo.png',
        color: 'from-emerald-600 to-teal-700',
    },
];

export const TRADAR_PROMOS: HousePromoDef[] = [
    {
        id: 'tradar-habits',
        brand: 'Tradar',
        title: 'Fix the trading habits that cost you money',
        subtitle: 'A trading journal that watches how you trade, not just what you made.',
        ctaText: 'See my habits',
        link: 'https://tradar.in',
        icon: LineChart,
        color: 'from-indigo-600 to-slate-900',
    },
    {
        id: 'tradar-revenge',
        brand: 'Tradar',
        title: 'Was that a setup, or a revenge trade?',
        subtitle: 'Tradar spots the pattern in your own trades and shows you when it happens.',
        ctaText: 'Open Tradar',
        link: 'https://tradar.in',
        icon: LineChart,
        color: 'from-indigo-600 to-slate-900',
    },
];

export const SITE_PROMOS: HousePromoDef[] = [
    {
        id: 'photo-resizer',
        brand: 'CalcSuite',
        title: 'Resize a photo or signature to an exact KB limit',
        subtitle: 'For exam and job forms. The file never leaves your phone.',
        ctaText: 'Resize now',
        link: '/calculator/image-resizer-kb/',
        icon: ImageDown,
        color: 'from-sky-500 to-blue-600',
    },
    {
        id: 'cgpa',
        brand: 'CalcSuite',
        title: 'CGPA to percentage, using your university’s own formula',
        subtitle: 'VTU, Anna University, GTU, AKTU, SPPU and more, each linked to the official document.',
        ctaText: 'Convert CGPA',
        link: '/calculator/cgpa-to-percentage/',
        icon: GraduationCap,
        color: 'from-violet-500 to-indigo-600',
    },
    {
        id: 'widget',
        brand: 'CalcSuite',
        title: 'Put our BMI calculator on your own site',
        subtitle: 'Copy one snippet and it matches your colours.',
        ctaText: 'Get the widget',
        link: '/widget-generator/',
        icon: Layout,
        color: 'from-blue-500 to-cyan-500',
    },
    {
        id: 'brain-arena',
        brand: 'CalcSuite',
        title: 'Today’s logic puzzles are up',
        subtitle: 'Sudoku, KenKen, Futoshiki, Skyscrapers and Binary. New every midnight.',
        ctaText: 'Play today’s',
        link: '/brain-training/',
        icon: Brain,
        color: 'from-blue-600 to-indigo-600',
    },
    {
        id: 'feedback',
        brand: 'CalcSuite',
        title: 'Missing a calculator?',
        subtitle: 'Tell us what you came looking for and we will try to build it.',
        ctaText: 'Suggest one',
        link: '/contact/',
        icon: MessageSquareHeart,
        color: 'from-rose-500 to-pink-600',
    },
];

const CAREER = /salary|lpa|pay-commission|job|labour|notice|gpa|marks|attendance|resume|hike|gratuity|leave_encash|epf|take-home/;
const TRADING = /sip|invest|brokerage|margin|stock|ltcg|cagr|xirr|mutual|swp|lumpsum|elss|trad|f-and-o|compound|gold/;

/** Stable for a given page and day, so a promo doesn't flicker between renders. */
function seedFor(path: string): number {
    let hash = Math.floor(Date.now() / 86400000);
    for (const char of path) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return hash;
}

/** One card per project for the desktop sidebar. */
export function sidebarPromos(path: string): HousePromoDef[] {
    const seed = seedFor(path);
    return [JSM_PROMOS, TRADAR_PROMOS, SITE_PROMOS].map((list) => list[seed % list.length]);
}

/**
 * The promo for a place inside the page. Topic first, and never one the sidebar
 * already shows. Give each place on a page its own `slot` so none repeats.
 */
export function pickHousePromo(path: string, slot = 0): HousePromoDef {
    const all = [...JSM_PROMOS, ...TRADAR_PROMOS, ...SITE_PROMOS];
    const start = seedFor(path) % all.length;
    const topic = CAREER.test(path) ? JSM_PROMOS : TRADING.test(path) ? TRADAR_PROMOS : [];
    const shown = sidebarPromos(path);
    const queue = [...new Set([...topic, ...all.slice(start), ...all.slice(0, start)])].filter((promo) => !shown.includes(promo));
    return queue[slot % queue.length];
}
