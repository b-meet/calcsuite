import type { ExplainedFormula } from '../types';
import { inr, pct } from '../finance';
import { UNIVERSITIES, formulaText, toPercent } from '../../calculators/education/universities';
import { lpaRow } from '../../calculators/salaryScenarios';
import { TAX_YEAR } from '../../utils/indiaTax';

const trim = (value: number, digits = 2) => String(Number(value.toFixed(digits)));

const cgpaToPercentage: ExplainedFormula = {
    fields: [
        { key: 'university', label: 'University or board', type: 'select', default: 'vtu', options: [...UNIVERSITIES.map((u) => ({ value: u.id, label: `${u.short}: ${formulaText(u)}` })), { value: 'custom', label: 'Another one (enter its formula)' }] },
        { key: 'direction', label: 'Convert', type: 'select', default: 'to', options: [{ value: 'to', label: 'CGPA to percentage' }, { value: 'from', label: 'Percentage to CGPA' }] },
        { key: 'cgpa', label: 'Your CGPA', default: 8, min: 0, max: 10, step: 0.01, showIf: (v) => v.s('direction') === 'to' },
        { key: 'percent', label: 'Your percentage', suffix: '%', default: 75, min: 0, max: 100, step: 0.01, showIf: (v) => v.s('direction') === 'from' },
        { key: 'multiply', label: 'Multiply by', default: 9.5, step: 0.01, showIf: (v) => v.s('university') === 'custom', hint: 'Look for the rule on the back of your grade card' },
        { key: 'subtract', label: 'Subtract this from CGPA first', default: 0, step: 0.01, showIf: (v) => v.s('university') === 'custom' },
    ],
    compute: (v) => {
        const uni = UNIVERSITIES.find((u) => u.id === v.s('university'));
        const rule = uni ?? { multiply: v.n('multiply'), subtract: v.n('subtract') };
        const back = v.s('direction') === 'from';
        const cgpa = v.n('cgpa');
        const table = { caption: `CGPA to percentage${uni ? `, ${uni.short}` : ''}`, head: ['CGPA', 'Percentage'], rows: [10, 9.5, 9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5].map((c) => [c.toFixed(1), `${trim(toPercent(c, rule))}%`]) };
        if (rule.multiply <= 0) return { label: 'Percentage', value: '–', warning: 'Enter a multiplier above zero.' };
        if (!back && cgpa > 10) return { label: 'Percentage', value: '–', warning: 'CGPA on this scale goes up to 10.' };
        return {
            label: back ? 'CGPA' : 'Percentage',
            value: back ? trim(Math.min(10, v.n('percent') / rule.multiply + rule.subtract)) : `${trim(toPercent(cgpa, rule))}%`,
            sub: `Percentage = ${formulaText(rule)}`,
            warning: uni?.note,
            table,
        };
    },
    formula: 'Percentage = (CGPA − a) × b. Each university sets its own a and b, and some leave out the subtraction.',
    notes: [
        'There is no single rule for India. The same 8.0 CGPA is 80% at Anna University, 72.5% at VTU and 71.2% at SPPU.',
        'If an application form gives its own conversion rule, use that one, whatever your university says.',
        'For a job or a foreign university, attach the official conversion certificate or the page of the regulations. A calculator screenshot is not proof.',
    ],
    faqs: [
        { question: 'Is CGPA × 9.5 correct for every university?', answer: 'No. The 9.5 rule comes from CBSE’s Class 10 grading, and Delhi University uses it too. Many technical universities use × 10, sometimes after subtracting 0.5 or 0.75.' },
        { question: 'What if my university is not listed?', answer: 'Choose "Another one" and type in the rule from your grade card, regulations or exam section website. We only list a university when we have found its own document.' },
        { question: 'How do I convert SGPA to percentage?', answer: 'Universities usually apply the same formula to one semester’s SGPA. For your whole degree, work out the CGPA first and convert that.' },
        { question: 'How do I convert CGPA to a 4.0 GPA?', answer: 'There is no official formula. Many foreign universities ask for your grades as they are, or for an evaluation from a service such as WES. Dividing by 2.5 gives a rough idea and nothing more.' },
    ],
    sources: UNIVERSITIES.map((u) => u.source),
};

const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const filled = (text: string) => text.trim() !== '';

const sgpaToCgpa: ExplainedFormula = {
    fields: [
        ...SEMESTERS.map((n) => ({ key: `s${n}`, label: `Semester ${n} SGPA`, default: ['7.8', '8.1', '7.5', '8.4'][n - 1] ?? '', min: 0, max: 10, step: 0.01 })),
        { key: 'mode', label: 'Credits', type: 'select', default: 'same', options: [{ value: 'same', label: 'Same every semester' }, { value: 'own', label: 'I’ll enter them' }] },
        ...SEMESTERS.map((n) => ({ key: `c${n}`, label: `Semester ${n} credits`, default: 20, min: 0, showIf: (v: { s: (k: string) => string }) => v.s('mode') === 'own' && filled(v.s(`s${n}`)) })),
        { key: 'target', label: 'CGPA you want at the end', default: 8, min: 0, max: 10, step: 0.01 },
        { key: 'total', label: 'Semesters in your course', default: 8, min: 1, max: 12 },
    ],
    compute: (v) => {
        const done = SEMESTERS.filter((n) => filled(v.s(`s${n}`)));
        if (!done.length) return { label: 'CGPA', value: '–', warning: 'Enter at least one semester. Leave the ones you have not finished blank.' };
        if (done.some((n) => v.n(`s${n}`) > 10)) return { label: 'CGPA', value: '–', warning: 'SGPA on this scale goes up to 10.' };
        const credit = (n: number) => (v.s('mode') === 'own' ? v.n(`c${n}`) : 1);
        const credits = done.reduce((s, n) => s + credit(n), 0);
        if (credits <= 0) return { label: 'CGPA', value: '–', warning: 'Enter credits above zero.' };
        const cgpa = done.reduce((s, n) => s + v.n(`s${n}`) * credit(n), 0) / credits;
        const left = Math.max(0, Math.round(v.n('total')) - done.length);
        // Assumes the semesters still to come carry the same credits as the average so far.
        const need = left > 0 ? (v.n('target') * (done.length + left) - cgpa * done.length) / left : 0;
        return {
            label: `CGPA after ${done.length} ${done.length === 1 ? 'semester' : 'semesters'}`,
            value: cgpa.toFixed(2),
            rows: [
                { label: 'Highest SGPA', value: Math.max(...done.map((n) => v.n(`s${n}`))).toFixed(2) },
                { label: 'Lowest SGPA', value: Math.min(...done.map((n) => v.n(`s${n}`))).toFixed(2) },
                { label: 'Semesters left', value: String(left) },
                ...(left > 0 ? [{ label: `SGPA needed in each to finish on ${trim(v.n('target'))}`, value: need > 10 ? 'Above 10: not possible' : need <= 0 ? 'Already safe' : need.toFixed(2), strong: true }] : []),
            ],
        };
    },
    formula: 'CGPA = Σ (SGPA × semester credits) ÷ total credits. If every semester has the same credits, it is the plain average.',
    notes: ['Semesters usually carry different credits, so a plain average can be off by a few hundredths. Use your credits if a cut-off is close.', 'Some universities count only certain years, or weigh later years more. Check your regulations.'],
    faqs: [
        { question: 'Can I just average my SGPAs?', answer: 'Only if every semester has the same number of credits. Otherwise multiply each SGPA by its credits, add them up and divide by total credits.' },
        { question: 'Does a backlog affect CGPA?', answer: 'A failed subject usually counts as zero grade points while its credits still count, so CGPA drops until you clear it. After that, most universities replace the grade.' },
        { question: 'How much can one semester change my CGPA?', answer: 'Less each time. After six equal semesters, scoring one full point higher in the seventh lifts your CGPA by about 0.14.' },
    ],
};

const attendance: ExplainedFormula = {
    fields: [
        { key: 'held', label: 'Classes held so far', default: 80, min: 0 },
        { key: 'attended', label: 'Classes you attended', default: 56, min: 0 },
        { key: 'need', label: 'Attendance required', suffix: '%', default: 75, min: 1, max: 99 },
        { key: 'left', label: 'Classes still to come this term', default: 40, min: 0, hint: 'Leave at 0 if you don’t know' },
    ],
    compute: (v) => {
        const [held, went, left] = [Math.floor(v.n('held')), Math.floor(v.n('attended')), Math.floor(v.n('left'))];
        const need = Math.min(99, Math.max(1, v.n('need'))) / 100;
        if (held <= 0) return { label: 'Attendance', value: '–', warning: 'Enter how many classes have been held.' };
        if (went > held) return { label: 'Attendance', value: '–', warning: 'You can’t attend more classes than were held.' };
        const now = went / held;
        const safe = now >= need;
        // The small offset stops 0.75 × 80 style rounding noise from adding a class.
        const canMiss = Math.max(0, Math.floor(went / need - held + 1e-9));
        const mustAttend = Math.max(0, Math.ceil((need * held - went) / (1 - need) - 1e-9));
        const best = (went + left) / (held + left);
        const skipOfLeft = Math.floor(went + left - need * (held + left) + 1e-9);
        return {
            label: 'Your attendance',
            value: pct(now * 100, 1),
            sub: safe
                ? canMiss === 0 ? 'You are right on the limit. Don’t miss the next class.' : `You can miss the next ${canMiss} ${canMiss === 1 ? 'class' : 'classes'}`
                : left > 0 && best < need ? `Below ${trim(need * 100)}%` : `Attend the next ${mustAttend} ${mustAttend === 1 ? 'class' : 'classes'} without a miss`,
            warning: left > 0 && best < need ? `Even if you attend all ${left} remaining classes you will reach ${pct(best * 100, 1)}. Speak to your college about medical or duty leave now.` : undefined,
            rows: left > 0 ? [
                { label: 'If you attend everything left', value: pct(best * 100, 1) },
                { label: `Of the ${left} left, you can miss`, value: String(Math.max(0, skipOfLeft)), strong: true },
                { label: 'So attend at least', value: String(Math.max(0, Math.min(left, left - skipOfLeft))) },
            ] : [],
        };
    },
    formula: 'Attendance % = attended ÷ held × 100. Classes needed in a row = (required × held − attended) ÷ (1 − required).',
    notes: ['Labs often count as two or three classes, and some colleges check each subject separately. Work out each subject on its own if yours does.', 'Plan to stay a few classes above the limit. One sick day should not put you under it.'],
    faqs: [
        { question: 'How many classes can I miss with 75% attendance?', answer: 'One in every four. Out of 100 classes you can miss 25, and out of 40 you can miss 10.' },
        { question: 'What is the CBSE attendance rule?', answer: 'CBSE requires 75% attendance to sit the Class 10 and 12 board exams. For the 2027 exams it is counted as of 1 January 2027. Up to 25% can be condoned for documented reasons such as serious illness.' },
        { question: 'Does medical leave count as attendance?', answer: 'Usually it does not add to your percentage, but it can be used to excuse a shortage. Submit the certificate when it happens, not at the end of term.' },
    ],
    sources: [{ label: 'CBSE', url: 'https://www.cbse.gov.in/' }],
};

const SUBJECTS = [1, 2, 3, 4, 5, 6];

const marksPercentage: ExplainedFormula = {
    fields: [
        ...SUBJECTS.map((n) => ({ key: `m${n}`, label: n === 6 ? 'Subject 6 (or additional)' : `Subject ${n}`, default: [82, 91, 76, 88, 79, 94][n - 1], min: 0, step: 0.5 })),
        { key: 'max', label: 'Full marks per subject', default: 100, min: 1 },
        { key: 'best', label: 'Count', type: 'select', default: '5', options: [{ value: 'all', label: 'All subjects' }, { value: '5', label: 'Best five' }, { value: '4', label: 'Best four' }] },
    ],
    compute: (v) => {
        const marks = SUBJECTS.filter((n) => filled(v.s(`m${n}`))).map((n) => v.n(`m${n}`));
        const max = v.n('max');
        if (!marks.length || max <= 0) return { label: 'Percentage', value: '–', warning: 'Enter at least one subject.' };
        if (marks.some((m) => m > max)) return { label: 'Percentage', value: '–', warning: `One of the marks is above ${max}.` };
        const sorted = [...marks].sort((a, b) => b - a);
        const of = (count: number) => {
            const used = sorted.slice(0, count);
            const total = used.reduce((s, m) => s + m, 0);
            return { total, full: used.length * max, percent: (total / (used.length * max)) * 100 };
        };
        const main = of(v.s('best') === 'all' ? sorted.length : Number(v.s('best')));
        const show = (r: ReturnType<typeof of>) => `${trim(r.percent)}%`;
        return {
            label: 'Percentage',
            value: show(main),
            sub: `${trim(main.total)} out of ${main.full}`,
            rows: [
                { label: 'All subjects', value: show(of(sorted.length)) },
                ...(sorted.length >= 5 ? [{ label: 'Best five', value: show(of(5)) }] : []),
                ...(sorted.length >= 4 ? [{ label: 'Best four', value: show(of(4)) }] : []),
                { label: 'Your lowest subject', value: trim(sorted.at(-1) ?? 0) },
            ],
        };
    },
    formula: 'Percentage = marks scored ÷ full marks × 100. For best of five, use only your five highest subjects.',
    notes: ['Colleges choose which subjects count. Many insist on English plus three or four others, so your own "best five" may not be theirs.', 'Leave a box blank if you have fewer subjects.'],
    faqs: [
        { question: 'Does CBSE give an overall percentage?', answer: 'No. CBSE prints marks for each subject and leaves the overall figure to the college or employer. If you took more than five subjects, the institution decides which five count.' },
        { question: 'How do I find the percentage of 450 out of 500?', answer: 'Divide and multiply by 100: 450 ÷ 500 × 100 = 90%.' },
        { question: 'Should I round my percentage up on a form?', answer: 'No. Write it to two decimals as calculated. If the cut-off is 60%, then 59.8% is below it unless the rules say otherwise.' },
    ],
    sources: [{ label: 'CBSE', url: 'https://www.cbse.gov.in/' }],
};

/** 7th Pay Commission entry pay by level. */
const PAY_LEVELS: [string, number][] = [
    ['1', 18000], ['2', 19900], ['3', 21700], ['4', 25500], ['5', 29200], ['6', 35400], ['7', 44900], ['8', 47600], ['9', 53100], ['10', 56100],
    ['11', 67700], ['12', 78800], ['13', 123100], ['13A', 131100], ['14', 144200], ['15', 182200], ['16', 205400], ['17', 225000], ['18', 250000],
];
const DA_NOW = 63;

const payCommission: ExplainedFormula = {
    fields: [
        { key: 'who', label: 'You receive', type: 'select', default: 'salary', options: [{ value: 'salary', label: 'A salary' }, { value: 'pension', label: 'A pension' }] },
        { key: 'level', label: 'Pay level', type: 'select', default: '6', options: PAY_LEVELS.map(([level, pay]) => ({ value: level, label: `Level ${level}: starts at ${inr(pay)}` })), showIf: (v) => v.s('who') === 'salary' },
        { key: 'basic', label: 'Your basic pay or pension now', prefix: '₹', default: 0, min: 0, hint: 'Leave at 0 to use the starting pay of the level' },
        { key: 'factor', label: 'Fitment factor you want to try', default: 2, min: 1, max: 4, step: 0.01, hint: 'Your assumption. Nothing has been announced.' },
        { key: 'da', label: 'DA now', suffix: '%', default: DA_NOW, min: 0, step: 1, hint: '63% from 1 July 2026' },
        { key: 'city', label: 'HRA city class', type: 'select', default: '30', options: [{ value: '30', label: 'X: 30%' }, { value: '20', label: 'Y: 20%' }, { value: '10', label: 'Z: 10%' }, { value: '0', label: 'No HRA' }], showIf: (v) => v.s('who') === 'salary' },
    ],
    compute: (v) => {
        const pension = v.s('who') === 'pension';
        const entry = PAY_LEVELS.find(([level]) => level === v.s('level'))?.[1] ?? 18000;
        const basic = v.n('basic') > 0 ? v.n('basic') : pension ? 9000 : entry;
        const hraRate = pension ? 0 : v.n('city') / 100;
        const da = v.n('da') / 100;
        const now = basic * (1 + da + hraRate);
        const newBasic = basic * v.n('factor');
        // DA restarts at zero, and HRA went back to 24/16/8% the last time that happened.
        const then = newBasic * (1 + hraRate * 0.8);
        const real = now > 0 ? (then / now - 1) * 100 : 0;
        const flat = now > 0 ? now / (basic * (1 + hraRate * 0.8)) : 0;
        return {
            label: pension ? 'New basic pension' : 'New basic pay',
            value: inr(newBasic),
            sub: `If the fitment factor is ${v.n('factor')}`,
            warning: 'This is a what-if, not a forecast. The Commission has not published a fitment factor, a pay matrix or a date.',
            rows: [
                { label: `${pension ? 'Pension' : 'Basic'} now`, value: inr(basic) },
                { label: `Now with DA${pension ? '' : ' and HRA'}`, value: inr(now) },
                { label: `New total${pension ? '' : ' with HRA'}, DA at 0%`, value: inr(then) },
                { label: 'Real change', value: `${real >= 0 ? '+' : ''}${pct(real, 1)}`, strong: true },
                { label: 'Factor at which you gain nothing', value: flat.toFixed(2) },
            ],
            table: { caption: 'The same pay at other factors', head: ['Factor', 'New basic', 'Real change'], rows: [1.8, 2, 2.28, 2.57, 2.86].map((f) => { const t = basic * f * (1 + hraRate * 0.8); return [f.toFixed(2), inr(basic * f), `${t >= now ? '+' : ''}${pct(now > 0 ? (t / now - 1) * 100 : 0, 1)}`]; }) },
        };
    },
    formula: 'New basic = current basic × fitment factor. Real change compares the new total (DA back at 0%) with today’s basic + DA + HRA.',
    notes: [
        'A factor of 2 does not double your pay. DA of 63% is folded into the new basic, so the first 1.63 only matches the basic and DA you already get.',
        'HRA is assumed to restart at 24%, 16% or 8%, as it did under the 7th Pay Commission. Transport allowance, NPS and tax are left out.',
        'DA will probably rise again before any new pay starts, which makes the real change smaller for the same factor.',
    ],
    faqs: [
        { question: 'Has the 8th Pay Commission fitment factor been announced?', answer: 'No. As of 29 December 2026 the government has announced no fitment factor, pay hike or implementation date. Figures such as 1.92, 2.28 or 2.86 are demands and guesses.' },
        { question: 'When will the 8th Pay Commission report come?', answer: 'It was given 18 months from 3 November 2025, which points to around May 2027. The government then has to accept it, and the 7th Commission took about seven months from report to orders.' },
        { question: 'What was the 7th Pay Commission fitment factor?', answer: '2.57. DA stood at 125% then, so 2.25 of that only merged DA, and the real rise in basic plus DA was about 14%.' },
        { question: 'What is the current DA for central government employees?', answer: '63% of basic pay from 1 July 2026, under the Finance Ministry order of 29 October 2026.' },
    ],
    sources: [{ label: 'Department of Expenditure', url: 'https://doe.gov.in/' }],
};

const LPA_TABLE = [3, 3.5, 4, 4.5, 5, 6, 7, 8, 9, 10, 12, 15, 18, 20, 25, 30, 40, 50];

const lpaToMonthly: ExplainedFormula = {
    fields: [
        { key: 'direction', label: 'Convert', type: 'select', default: 'to', options: [{ value: 'to', label: 'LPA to monthly' }, { value: 'from', label: 'Monthly in-hand to LPA' }] },
        { key: 'lpa', label: 'Package', suffix: 'LPA', default: 6, min: 0, max: 500, step: 0.05, hint: '1 LPA is ₹1,00,000 a year', showIf: (v) => v.s('direction') === 'to' },
        { key: 'monthly', label: 'In hand each month', prefix: '₹', default: 50000, min: 0, showIf: (v) => v.s('direction') === 'from' },
    ],
    compute: (v) => {
        let lpa = Math.min(500, Math.max(0, v.n('lpa')));
        if (v.s('direction') === 'from') {
            let [low, high] = [0, 1000];
            for (let i = 0; i < 50; i += 1) {
                const mid = (low + high) / 2;
                if (lpaRow(mid).capped < v.n('monthly')) low = mid;
                else high = mid;
            }
            lpa = (low + high) / 2;
        }
        const row = lpaRow(lpa);
        const back = v.s('direction') === 'from';
        return {
            label: back ? 'You need a package of about' : 'In hand, per month',
            value: back ? `${lpa.toFixed(2)} LPA` : inr(row.capped),
            sub: back ? undefined : 'With PF on pay up to ₹25,000',
            rows: [
                { label: 'CTC ÷ 12', value: inr(row.monthlyCtc) },
                { label: 'In hand if PF is on full basic', value: inr(row.full), strong: true },
                { label: 'Income tax a month', value: inr(row.tax) },
                { label: 'In hand a year', value: inr(row.capped * 12) },
            ],
            table: { caption: `LPA to monthly in-hand salary, ${TAX_YEAR}`, head: ['LPA', 'CTC ÷ 12', 'In hand'], rows: LPA_TABLE.map((l) => { const r = lpaRow(l); return [String(l), inr(r.monthlyCtc), inr(r.capped)]; }) },
        };
    },
    formula: 'Monthly CTC = LPA × 1,00,000 ÷ 12. In hand = monthly CTC − employer PF − your PF − professional tax − income tax.',
    notes: ['Assumes basic pay at 50% of CTC, no variable pay, ₹200 a month of professional tax and the new tax regime.', 'If part of your package is a yearly bonus, take it out before converting. It will not be in your monthly salary.'],
    faqs: [
        { question: 'What does LPA mean?', answer: 'Lakhs per annum: your yearly package in units of ₹1,00,000. 6 LPA is ₹6,00,000 a year, or ₹50,000 a month before deductions.' },
        { question: 'Why is my in-hand salary less than LPA divided by 12?', answer: 'The package includes your employer’s PF share, which goes to your PF account. Your own PF, professional tax and income tax also come off before the salary reaches your bank.' },
        { question: 'Up to what LPA is there no income tax?', answer: `In the new regime for ${TAX_YEAR}, a gross salary up to ₹12.75 lakh has no income tax. Because employer PF is left out of gross salary, a CTC slightly above that can still be tax-free.` },
    ],
};

const goldJewellery: ExplainedFormula = {
    fields: [
        { key: 'rate', label: '24K gold price per gram', prefix: '₹', default: 12600, min: 0, hint: 'Around ₹12,600 on 29 December 2026. Put in today’s rate.' },
        { key: 'purity', label: 'Purity', type: 'select', default: '22', options: [{ value: '24', label: '24K (999)' }, { value: '22', label: '22K (916)' }, { value: '18', label: '18K (750)' }, { value: '14', label: '14K (585)' }] },
        { key: 'weight', label: 'Net gold weight', suffix: 'g', default: 10, min: 0, step: 0.01, hint: 'Without stones. It is printed on the hallmarked bill.' },
        { key: 'mode', label: 'Making charges are', type: 'select', default: 'percent', options: [{ value: 'percent', label: 'A percentage of the gold' }, { value: 'gram', label: 'Rupees per gram' }] },
        { key: 'making', label: 'Making charge', suffix: '%', default: 12, min: 0, step: 0.5, showIf: (v) => v.s('mode') === 'percent' },
        { key: 'perGram', label: 'Making charge per gram', prefix: '₹', default: 1000, min: 0, showIf: (v) => v.s('mode') === 'gram' },
        { key: 'stones', label: 'Stones and hallmarking', prefix: '₹', default: 50, min: 0 },
    ],
    compute: (v) => {
        const perGram = (v.n('rate') * v.n('purity')) / 24;
        const gold = perGram * v.n('weight');
        const making = v.s('mode') === 'percent' ? (gold * v.n('making')) / 100 : v.n('perGram') * v.n('weight');
        const before = gold + making + v.n('stones');
        const gst = before * 0.03;
        const total = before + gst;
        return {
            label: 'You pay',
            value: inr(total),
            rows: [
                { label: `Gold, at ${inr(perGram)} a gram`, value: inr(gold) },
                { label: 'Making charges', value: inr(making) },
                { label: 'Stones and hallmarking', value: inr(v.n('stones')) },
                { label: 'GST at 3%', value: inr(gst) },
                { label: 'Paid over the gold’s value', value: gold > 0 ? `${inr(total - gold)} (${pct(((total - gold) / gold) * 100, 1)})` : '–', strong: true },
                { label: 'Gold must rise this much to break even', value: gold > 0 ? pct((total / gold - 1) * 100, 1) : '–' },
            ],
            table: { caption: 'The same piece at other making charges', head: ['Making', 'Total'], rows: [5, 8, 12, 15, 20, 25].map((m) => [`${m}%`, inr((gold * (1 + m / 100) + v.n('stones')) * 1.03)]) },
        };
    },
    formula: 'Price = (gold weight × 24K rate × karat ÷ 24 + making charges + stones) × 1.03',
    notes: [
        'Jewellers quote their own 22K rate, which can be a little above or below the 24K rate × 22 ÷ 24. Ask for the rate per gram first, then the making charge.',
        'When you sell or exchange, you are paid for the gold only. Making charges and GST do not come back.',
        'Look for the six-character HUID on the piece. You can check it in the BIS Care app before you pay.',
    ],
    faqs: [
        { question: 'Is GST on making charges 5% or 3%?', answer: 'When you buy a finished piece from a jeweller, 3% applies to the whole bill, making charges included. The 5% rate is for job work, when you give your own gold to be made into jewellery.' },
        { question: 'What is a fair making charge?', answer: 'Plain chains and bangles are often 5% to 12%, while detailed or temple work can be 20% or more. It is the most negotiable part of the bill.' },
        { question: 'Is 916 the same as 22K?', answer: 'Yes. 916 means 91.6% gold, which is 22 parts out of 24. 750 is 18K and 585 is 14K.' },
    ],
    sources: [{ label: 'GST Council: gems and jewellery FAQ', url: 'https://gstcouncil.gov.in/sites/default/files/2024-02/sectoral-fq-gems-jewellery.pdf' }, { label: 'Bureau of Indian Standards', url: 'https://www.bis.gov.in/' }],
};

/** Formula tools that live in the main registry. Their titles and descriptions are set there. */
export const FEATURED: Record<string, ExplainedFormula> = {
    'cgpa-to-percentage': cgpaToPercentage,
    'sgpa-to-cgpa': sgpaToCgpa,
    attendance,
    'marks-percentage': marksPercentage,
    '8th-pay-commission': payCommission,
    'lpa-to-monthly-salary': lpaToMonthly,
    'gold-jewellery-price': goldJewellery,
};
