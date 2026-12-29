import type { ToolDef } from '../types';
import { inr, inr2, pct, pickYears, sipValue, solveRate, years } from '../finance';

const RETURN_NOTE = 'The return is your assumption. Markets do not pay a fixed rate, so try a lower number as well and see if the plan still works.';

const lumpsum: ToolDef = {
    title: 'Lumpsum Calculator: One-Time Investment Value After Inflation',
    description: 'See what a one-time mutual fund or stock investment could grow to, year by year, and what that amount will buy after inflation.',
    intro: 'A lumpsum grows by compounding: ₹1,00,000 at 12% a year becomes about ₹3,10,585 in 10 years. At 6% inflation, that buys what ₹1,73,429 buys today. This calculator shows both numbers.',
    fields: [
        { key: 'amount', label: 'Amount invested', prefix: '₹', default: 100000, min: 0 },
        { key: 'rate', label: 'Expected return a year', suffix: '%', default: 12, step: 0.1 },
        { key: 'years', label: 'Years', default: 10, min: 1, max: 60 },
        { key: 'inflation', label: 'Inflation a year', suffix: '%', default: 6, step: 0.1 },
    ],
    compute: (v) => {
        const [p, r, t, inf] = [v.n('amount'), v.n('rate') / 100, Math.min(v.n('years'), 60), v.n('inflation') / 100];
        const value = p * Math.pow(1 + r, t);
        const real = value / Math.pow(1 + inf, t);
        const rows = Array.from({ length: Math.floor(t) }, (_, i) => ({ year: i + 1, value: p * Math.pow(1 + r, i + 1) }));
        return {
            label: `Value after ${years(t)}`,
            value: inr(value),
            rows: [
                { label: 'You put in', value: inr(p) },
                { label: 'Growth', value: inr(value - p) },
                { label: 'Worth in today’s money', value: inr(real), strong: true },
            ],
            table: { caption: 'Year by year', head: ['Year', 'Value'], rows: pickYears(rows).map((row) => [String(row.year), inr(row.value)]) },
        };
    },
    formula: 'Value = Amount × (1 + yearly return)^years',
    notes: [RETURN_NOTE, 'Gains are taxed when you sell. For equity funds held over a year, that is 12.5% on gains above ₹1.25 lakh a year.'],
    faqs: [
        { question: 'Is lumpsum better than SIP?', answer: 'If the market rises steadily, a lumpsum wins because all the money is invested from day one. If it falls first, a SIP buys more units at lower prices. If a fall right after investing would make you sell, spreading the money over 6 to 12 months is easier to live with.' },
        { question: 'How long does a lumpsum take to double?', answer: 'Divide 72 by the yearly return. At 12% it takes about 6 years, at 8% about 9 years.' },
    ],
};

const swp: ToolDef = {
    title: 'SWP Calculator: How Long Will Your Corpus Last?',
    description: 'Enter a corpus and a monthly withdrawal to see how many years the money lasts, with withdrawals that rise with inflation.',
    intro: 'A systematic withdrawal plan pays you a fixed amount from your fund every month while the rest stays invested. The money lasts forever only if you take out less than it earns. Raising the withdrawal each year for inflation is what empties most plans early, so include it.',
    fields: [
        { key: 'corpus', label: 'Corpus', prefix: '₹', default: 5000000, min: 0 },
        { key: 'withdrawal', label: 'Monthly withdrawal', prefix: '₹', default: 30000, min: 0 },
        { key: 'rate', label: 'Expected return a year', suffix: '%', default: 9, step: 0.1 },
        { key: 'rise', label: 'Raise the withdrawal each year by', suffix: '%', default: 5, step: 0.5 },
        { key: 'years', label: 'Years to check', default: 25, min: 1, max: 50 },
    ],
    compute: (v) => {
        const rate = v.n('rate') / 1200;
        let balance = v.n('corpus');
        let monthly = v.n('withdrawal');
        let taken = 0;
        let emptyAfter = 0;
        const total = Math.min(v.n('years'), 50) * 12;
        const rows: { year: number; monthly: number; balance: number }[] = [];
        for (let m = 1; m <= total; m += 1) {
            balance *= 1 + rate;
            const paid = Math.min(monthly, balance);
            balance -= paid;
            taken += paid;
            const isYearEnd = m % 12 === 0;
            if (balance <= 0.5 && v.n('withdrawal') > 0) {
                emptyAfter = m;
                rows.push({ year: Math.ceil(m / 12), monthly, balance: 0 });
                break;
            }
            if (isYearEnd) {
                rows.push({ year: m / 12, monthly, balance });
                monthly *= 1 + v.n('rise') / 100;
            }
        }
        const y = Math.floor(emptyAfter / 12);
        const mo = emptyAfter % 12;
        return {
            label: emptyAfter ? 'Your money runs out after' : `Left after ${years(total / 12)}`,
            value: emptyAfter ? `${years(y)}${mo ? ` ${mo} mo` : ''}` : inr(balance),
            rows: [
                { label: 'Total withdrawn', value: inr(taken) },
                { label: 'First year, taken out per year', value: `${pct(v.n('corpus') ? (v.n('withdrawal') * 1200) / v.n('corpus') : 0, 1)} of corpus` },
            ],
            table: { caption: 'Year by year', head: ['Year', 'Per month', 'Balance'], rows: pickYears(rows).map((r) => [String(r.year), inr(r.monthly), inr(r.balance)]) },
        };
    },
    formula: 'Each month: Balance = Balance × (1 + return ÷ 12) − withdrawal',
    notes: [RETURN_NOTE, 'A bad market in the first few years hurts an SWP far more than the same fall later. Keeping two or three years of withdrawals in a liquid fund avoids selling into a crash.'],
    faqs: [
        { question: 'What is a safe SWP rate?', answer: 'Taking out 3% to 4% of the corpus in the first year, then raising it with inflation, is a common cautious range for a 25 to 30 year plan. Check yours here with a lower return than you expect.' },
        { question: 'How is an SWP taxed?', answer: 'Only the gain inside each withdrawal is taxed, not the whole amount. For equity funds held over a year that is 12.5% on yearly gains above ₹1.25 lakh. For debt funds bought after 1 April 2023, gains are taxed at your slab rate.' },
    ],
};

const mutualFundReturns: ToolDef = {
    title: 'Mutual Fund Calculator: Direct vs Regular Plan Returns',
    description: 'See what a mutual fund SIP or lumpsum grows to after the expense ratio, and how much a regular plan costs you compared with direct.',
    intro: 'Two plans of the same fund hold the same shares, but the regular plan charges a higher expense ratio to pay the distributor. Over 15 or 20 years, a 1% difference can take a noticeable share of your final amount. Enter both ratios to see it in rupees.',
    fields: [
        { key: 'monthly', label: 'Monthly SIP', prefix: '₹', default: 10000, min: 0 },
        { key: 'lumpsum', label: 'One-time amount', prefix: '₹', default: 0, min: 0 },
        { key: 'gross', label: 'Fund return before costs', suffix: '%', default: 13, step: 0.1 },
        { key: 'years', label: 'Years', default: 15, min: 1, max: 60 },
        { key: 'direct', label: 'Direct plan expense ratio', suffix: '%', default: 0.7, step: 0.05 },
        { key: 'regular', label: 'Regular plan expense ratio', suffix: '%', default: 1.7, step: 0.05 },
    ],
    compute: (v) => {
        const t = Math.min(v.n('years'), 60);
        const final = (expense: number) => {
            const rate = v.n('gross') - expense;
            return sipValue(v.n('monthly'), rate, t).value + v.n('lumpsum') * Math.pow(1 + rate / 100, t);
        };
        const direct = final(v.n('direct'));
        const regular = final(v.n('regular'));
        const invested = v.n('monthly') * 12 * t + v.n('lumpsum');
        return {
            label: `Direct plan after ${years(t)}`,
            value: inr(direct),
            rows: [
                { label: 'Regular plan', value: inr(regular) },
                { label: 'Cost of the regular plan', value: inr(direct - regular), strong: true },
                { label: 'You put in', value: inr(invested) },
                { label: 'Direct plan growth', value: inr(direct - invested) },
            ],
        };
    },
    formula: 'Net return = fund return − expense ratio, then compounded monthly for the SIP and yearly for the one-time amount',
    notes: [RETURN_NOTE, 'You will find both expense ratios on the fund house’s website or in the scheme factsheet.'],
    faqs: [
        { question: 'Is the expense ratio charged separately?', answer: 'No. It is taken out of the fund’s value a little every day, so the NAV you see is already after costs.' },
        { question: 'Can I switch from regular to direct?', answer: 'Yes, but the switch counts as a sale and a new purchase, so exit load and capital gains tax can apply. Many people start new SIPs in direct and move old units as they become long-term.' },
    ],
};

const stepUpSip: ToolDef = {
    title: 'Step-Up SIP Calculator: Raise Your SIP Every Year',
    description: 'Compare a SIP that rises every year with one that stays flat, and see the difference in rupees at the end.',
    intro: 'A step-up SIP raises your monthly amount once a year, usually when your salary goes up. ₹10,000 a month for 15 years at 12% grows to about ₹50 lakh. Raise it by 10% each year and it is about ₹87 lakh.',
    fields: [
        { key: 'monthly', label: 'Starting monthly SIP', prefix: '₹', default: 10000, min: 0 },
        { key: 'step', label: 'Raise each year by', suffix: '%', default: 10, step: 1 },
        { key: 'rate', label: 'Expected return a year', suffix: '%', default: 12, step: 0.1 },
        { key: 'years', label: 'Years', default: 15, min: 1, max: 60 },
    ],
    compute: (v) => {
        const up = sipValue(v.n('monthly'), v.n('rate'), v.n('years'), v.n('step'));
        const flat = sipValue(v.n('monthly'), v.n('rate'), v.n('years'));
        return {
            label: `Step-up SIP after ${years(Math.min(v.n('years'), 60))}`,
            value: inr(up.value),
            rows: [
                { label: 'Same SIP without step-up', value: inr(flat.value) },
                { label: 'Extra from stepping up', value: inr(up.value - flat.value), strong: true },
                { label: 'You put in', value: inr(up.invested) },
                { label: 'Growth', value: inr(up.value - up.invested) },
            ],
            table: { caption: 'Year by year', head: ['Year', 'Monthly SIP', 'Value'], rows: pickYears(up.byYear).map((r) => [String(r.year), inr(r.instalment), inr(r.value)]) },
        };
    },
    formula: 'Each month: Value = (Value + SIP) × (1 + return ÷ 12). The SIP rises by the step-up rate every 12 months.',
    notes: [RETURN_NOTE, 'Check the last few rows of the table. If the monthly amount there looks impossible, lower the step-up rate.'],
    faqs: [
        { question: 'How much should I step up each year?', answer: 'Match it to your usual raise, or a little less. If your salary grows about 9% a year, a 5% to 8% step-up stays affordable.' },
        { question: 'Can I set this up automatically?', answer: 'Most fund houses and investing apps let you add a yearly top-up when you register the SIP, as a percentage or a fixed amount.' },
    ],
};

const cagr: ToolDef = {
    title: 'CAGR Calculator: Yearly Growth Rate of an Investment',
    description: 'Turn a start value and an end value into one yearly growth rate, so you can compare investments held for different periods.',
    intro: 'CAGR is the steady yearly rate that would take you from the start value to the end value. ₹1,00,000 that became ₹2,00,000 in 5 years grew at 14.87% a year, not 20%, because each year builds on the last.',
    fields: [
        { key: 'start', label: 'Start value', prefix: '₹', default: 100000, min: 0 },
        { key: 'end', label: 'End value', prefix: '₹', default: 200000, min: 0 },
        { key: 'years', label: 'Years', default: 5, min: 0, step: 0.1, hint: 'Decimals work: 2 years 6 months is 2.5' },
    ],
    compute: (v) => {
        const [a, b, t] = [v.n('start'), v.n('end'), v.n('years')];
        if (a <= 0 || b <= 0 || t <= 0) return { label: 'CAGR', value: '–', warning: 'Enter values above zero.' };
        const rate = Math.pow(b / a, 1 / t) - 1;
        return {
            label: 'CAGR',
            value: pct(rate * 100),
            rows: [
                { label: 'Total growth', value: pct((b / a - 1) * 100) },
                { label: 'Gain', value: inr(b - a) },
                { label: 'Doubles every', value: rate > 0 ? `${(Math.log(2) / Math.log(1 + rate)).toFixed(1)} years` : 'Not growing' },
            ],
        };
    },
    formula: 'CAGR = (End value ÷ Start value)^(1 ÷ years) − 1',
    notes: ['CAGR only works for one investment and one final value. If you added or took out money along the way, as in a SIP, use XIRR.'],
    faqs: [
        { question: 'What is the difference between CAGR and absolute return?', answer: 'Absolute return ignores time. A 50% gain is excellent in one year and poor over ten. CAGR turns both into a yearly rate you can compare.' },
        { question: 'What is a good CAGR?', answer: 'Compare it with what you could have earned safely over the same period. If an FD paid 7%, a 9% CAGR from shares paid only 2% extra for the risk.' },
    ],
};

function parseCashFlows(text: string) {
    return text
        .split('\n')
        .map((line) => line.trim().match(/^(\d{4}-\d{2}-\d{2})[\s,;]+(-?[\d,]*\.?\d+)$/))
        .filter((m): m is RegExpMatchArray => Boolean(m))
        .map((m) => ({ time: Date.parse(m[1]), amount: Number(m[2].replace(/,/g, '')) }))
        .filter((flow) => Number.isFinite(flow.time) && Number.isFinite(flow.amount))
        .sort((a, b) => a.time - b.time);
}

const xirr: ToolDef = {
    title: 'XIRR Calculator: Real Return on SIPs and Irregular Investments',
    description: 'Paste your investment dates and amounts to get the yearly return that accounts for when each rupee went in.',
    intro: 'XIRR gives one yearly return for money that went in and out on different dates. Put each payment on its own line with a minus sign, then add the current value as the last line without one.',
    fields: [
        { key: 'flows', label: 'Date and amount, one per line', type: 'lines', default: '2025-01-05, -50000\n2025-07-05, -50000\n2026-01-05, -50000\n2026-12-29, 172000', hint: 'YYYY-MM-DD, amount. Money you invested is negative; withdrawals and the value today are positive.' },
    ],
    compute: (v) => {
        const flows = parseCashFlows(v.s('flows'));
        if (!flows.some((f) => f.amount < 0) || !flows.some((f) => f.amount > 0)) {
            return { label: 'XIRR', value: '–', warning: 'Add at least one negative line (money in) and one positive line (money out or value today).' };
        }
        const start = flows[0].time;
        const rate = solveRate((r) => flows.reduce((sum, f) => sum + f.amount / Math.pow(1 + r, (f.time - start) / 31536000000), 0));
        const invested = -flows.filter((f) => f.amount < 0).reduce((sum, f) => sum + f.amount, 0);
        const received = flows.filter((f) => f.amount > 0).reduce((sum, f) => sum + f.amount, 0);
        return {
            label: 'XIRR',
            value: rate === null ? '–' : pct(rate * 100),
            warning: rate === null ? 'No single yearly rate fits these amounts. Check the signs and dates.' : undefined,
            rows: [
                { label: 'Total invested', value: inr(invested) },
                { label: 'Received plus current value', value: inr(received) },
                { label: 'Gain', value: inr(received - invested) },
                { label: 'Lines read', value: String(flows.length) },
            ],
        };
    },
    formula: 'XIRR is the rate r where the sum of amount ÷ (1 + r)^(days ÷ 365) is zero',
    notes: ['This matches XIRR in Excel and Google Sheets, which also use a 365-day year.', 'An XIRR over a few months can look huge or terrible, because it scales a short period up to a full year.'],
    faqs: [
        { question: 'Why is my XIRR different from the return in my app?', answer: 'Many apps show absolute return: gain divided by total invested. XIRR accounts for the fact that recent instalments have had little time to grow, so it is usually higher than a simple yearly average.' },
        { question: 'When should I use CAGR instead?', answer: 'Use CAGR for a single investment with no additions or withdrawals. With one payment in and one value out, both give the same answer.' },
    ],
};

const elss: ToolDef = {
    title: 'ELSS Calculator: Tax Saved and Value After the 3-Year Lock-In',
    description: 'Work out the tax an ELSS investment saves under the old regime and what the money could be worth when the lock-in ends.',
    intro: 'ELSS funds qualify for the ₹1.5 lakh deduction (the old Section 80C) with the shortest lock-in of any 80C option: three years. The deduction only exists in the old tax regime. If you are on the new regime, which is the default, ELSS saves you no tax.',
    fields: [
        { key: 'regime', label: 'Tax regime', type: 'select', default: 'old', options: [{ value: 'old', label: 'Old regime' }, { value: 'new', label: 'New regime (default)' }] },
        { key: 'amount', label: 'Amount invested this year', prefix: '₹', default: 150000, min: 0 },
        { key: 'slab', label: 'Your highest slab rate', type: 'select', default: '30', options: [{ value: '5', label: '5%' }, { value: '20', label: '20%' }, { value: '30', label: '30%' }], showIf: (v) => v.s('regime') === 'old' },
        { key: 'rate', label: 'Expected return a year', suffix: '%', default: 12, step: 0.1 },
        { key: 'years', label: 'Years held', default: 3, min: 3, max: 40 },
    ],
    compute: (v) => {
        const amount = v.n('amount');
        const saved = v.s('regime') === 'old' ? Math.min(amount, 150000) * (v.n('slab') / 100) * 1.04 : 0;
        const t = Math.max(3, v.n('years'));
        const value = amount * Math.pow(1 + v.n('rate') / 100, t);
        const gainTax = Math.max(0, value - amount - 125000) * 0.125 * 1.04;
        return {
            label: 'Tax saved this year',
            value: inr(saved),
            warning: v.s('regime') === 'new' ? 'The new regime has no 80C deduction, so there is no tax saving. The fund can still be a normal equity investment.' : undefined,
            rows: [
                { label: `Value after ${years(t)}`, value: inr(value) },
                { label: 'Tax on gains if sold in one year', value: inr(gainTax) },
                { label: 'What you keep', value: inr(value - gainTax), strong: true },
            ],
        };
    },
    formula: 'Tax saved = lower of amount and ₹1,50,000 × slab rate × 1.04 (cess)',
    notes: [RETURN_NOTE, 'The ₹1.5 lakh limit is shared with EPF, PPF, life insurance and home loan principal. Your EPF may already use most of it.', 'Each SIP instalment has its own three-year lock-in.'],
    faqs: [
        { question: 'What is the last date to invest for this tax year?', answer: 'The units must be allotted by 31 March 2027 to count for tax year 2026-27. Invest a few working days earlier, because payment and allotment take time.' },
        { question: 'Can I withdraw ELSS before three years?', answer: 'No. Unlike PPF or tax-saving FDs, there is no early exit at any penalty.' },
    ],
};

const ltcg: ToolDef = {
    title: 'Capital Gains Tax Calculator: Shares, Funds, Gold and Property',
    description: 'Find out if your gain is short-term or long-term and the tax on it, using the rates for tax year 2026-27.',
    intro: 'Listed shares and equity funds become long-term after 12 months, and are then taxed at 12.5% on gains above ₹1.25 lakh a year. Sold earlier, the whole gain is taxed at 20%. Gold, property and unlisted shares become long-term after 24 months and are taxed at 12.5% with no ₹1.25 lakh exemption.',
    fields: [
        { key: 'asset', label: 'What did you sell?', type: 'select', default: 'equity', options: [{ value: 'equity', label: 'Listed shares or equity funds' }, { value: 'other', label: 'Gold, property or unlisted shares' }] },
        { key: 'buy', label: 'Bought for', prefix: '₹', default: 500000, min: 0 },
        { key: 'sell', label: 'Sold for', prefix: '₹', default: 800000, min: 0 },
        { key: 'cost', label: 'Selling costs', prefix: '₹', default: 0, min: 0, hint: 'Brokerage, transfer fees. STT does not count.' },
        { key: 'months', label: 'Months held', default: 18, min: 0 },
        { key: 'used', label: '₹1.25 lakh exemption already used this year', prefix: '₹', default: 0, min: 0, showIf: (v) => v.s('asset') === 'equity' && v.n('months') > 12 },
        { key: 'slab', label: 'Your slab rate', suffix: '%', default: 30, showIf: (v) => v.s('asset') === 'other' && v.n('months') <= 24 },
    ],
    compute: (v) => {
        const equity = v.s('asset') === 'equity';
        const long = v.n('months') > (equity ? 12 : 24);
        const gain = v.n('sell') - v.n('buy') - v.n('cost');
        const exempt = equity && long ? Math.max(0, 125000 - v.n('used')) : 0;
        const taxable = Math.max(0, gain - exempt);
        const rate = long ? 12.5 : equity ? 20 : v.n('slab');
        const tax = taxable * (rate / 100) * 1.04;
        return {
            label: gain < 0 ? 'Capital loss' : `Tax on this ${long ? 'long-term' : 'short-term'} gain`,
            value: gain < 0 ? inr(-gain) : inr(tax),
            sub: gain < 0 ? 'Report it in your return: it can be set off against gains for eight years.' : undefined,
            rows: gain < 0 ? [] : [
                { label: 'Gain', value: inr(gain) },
                { label: 'Exempt', value: inr(Math.min(exempt, gain)) },
                { label: `Taxed at ${rate}% plus 4% cess`, value: inr(taxable) },
                { label: 'Gain after tax', value: inr(gain - tax), strong: true },
            ],
        };
    },
    formula: 'Tax = (sale price − cost − selling costs − exemption) × rate × 1.04',
    notes: [
        'Surcharge is not included. It applies when total income is above ₹50 lakh.',
        'For land or a building bought before 23 July 2024, resident individuals can also choose 20% with indexation if that works out lower.',
        'Debt funds bought on or after 1 April 2023 are always taxed at your slab rate.',
    ],
    faqs: [
        { question: 'Does the ₹12 lakh rebate cover capital gains?', answer: 'No. The new-regime rebate does not apply to gains taxed at special rates, such as 12.5% or 20% on shares. You can owe this tax even if your total income is under ₹12 lakh.' },
        { question: 'How do people use the ₹1.25 lakh exemption each year?', answer: 'It does not carry forward. Some investors sell enough long-term units before 31 March to book up to ₹1.25 lakh of gains, then buy back, which raises their cost for later.' },
    ],
    sources: [{ label: 'Income Tax Department', url: 'https://www.incometax.gov.in/' }],
};

const stockAverage: ToolDef = {
    title: 'Stock Average Calculator: New Average Price After Buying More',
    description: 'Add up to three purchases to get your average buy price, and see how far the stock must rise for you to break even.',
    intro: 'Your average price is total money spent divided by total shares. Buying 100 shares at ₹500 and 100 more at ₹400 makes your average ₹450. It lowers the price you need to break even, but it also doubles what you have at risk in one stock.',
    fields: [
        { key: 'q1', label: 'First buy: shares', default: 100, min: 0 },
        { key: 'p1', label: 'First buy: price', prefix: '₹', default: 500, min: 0 },
        { key: 'q2', label: 'Second buy: shares', default: 100, min: 0 },
        { key: 'p2', label: 'Second buy: price', prefix: '₹', default: 400, min: 0 },
        { key: 'q3', label: 'Third buy: shares', default: 0, min: 0 },
        { key: 'p3', label: 'Third buy: price', prefix: '₹', default: 0, min: 0 },
        { key: 'now', label: 'Price now', prefix: '₹', default: 400, min: 0 },
    ],
    compute: (v) => {
        const buys = [1, 2, 3].map((i) => ({ q: v.n(`q${i}`), p: v.n(`p${i}`) }));
        const shares = buys.reduce((s, b) => s + b.q, 0);
        const spent = buys.reduce((s, b) => s + b.q * b.p, 0);
        if (shares <= 0) return { label: 'Average price', value: '–', warning: 'Enter at least one purchase.' };
        const avg = spent / shares;
        const now = v.n('now');
        return {
            label: 'Average price',
            value: inr2(avg),
            rows: [
                { label: 'Shares held', value: shares.toLocaleString('en-IN') },
                { label: 'Total spent', value: inr(spent) },
                { label: 'Profit or loss now', value: inr(shares * now - spent) },
                { label: 'Rise needed to break even', value: now > 0 && now < avg ? pct((avg / now - 1) * 100) : 'Already there', strong: true },
            ],
        };
    },
    formula: 'Average price = total amount spent ÷ total shares',
    notes: ['Brokerage and charges are not included, so your real break-even is slightly higher.'],
    faqs: [
        { question: 'Is averaging down a good idea?', answer: 'It depends on why the price fell. If your reason for buying still holds and the position stays within the limit you set, a lower price is a better deal. If you are buying only to feel closer to break-even, you are adding money to a losing decision.' },
        { question: 'How does tax work after averaging?', answer: 'Tax uses first in, first out, not the average. The shares you bought first are treated as sold first, at their own cost and holding period.' },
    ],
};

export const investmentTools: Record<string, ToolDef> = {
    lumpsum, swp, mutual_fund_returns: mutualFundReturns, step_up_sip: stepUpSip, cagr, xirr, elss, ltcg, stock_average: stockAverage,
};
