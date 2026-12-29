import type { ToolDef } from '../types';
import { inr, pct, pickYears, sipValue, years } from '../finance';
import { computeInHand, EPF_WAGE_CEILING, type PfMode } from '../../utils/indiaSalary';
import { TAX_YEAR } from '../../utils/indiaTax';

const epf: ToolDef = {
    title: 'EPF Calculator: PF Balance at Retirement with the ₹25,000 Wage Limit',
    description: 'Project your EPF balance to retirement at 8.25%, with the employer share split correctly between EPF and pension.',
    intro: 'You put in 12% of basic pay plus DA and your employer matches it, but 8.33% of the employer’s part goes to the pension scheme (EPS), not to your PF balance. Since 17 September 2026 the wage limit is ₹25,000, so at the limit you pay ₹3,000 a month, and ₹917 of the employer’s ₹3,000 reaches your PF.',
    fields: [
        { key: 'basic', label: 'Basic pay + DA a month', prefix: '₹', default: 40000, min: 0 },
        { key: 'mode', label: 'PF is cut on', type: 'select', default: 'ceiling', options: [{ value: 'ceiling', label: 'Up to ₹25,000 of pay' }, { value: 'full', label: 'All of basic + DA' }] },
        { key: 'balance', label: 'PF balance today', prefix: '₹', default: 200000, min: 0 },
        { key: 'age', label: 'Your age', default: 28, min: 15, max: 57 },
        { key: 'retire', label: 'Retirement age', default: 58, min: 40, max: 60 },
        { key: 'raise', label: 'Raise a year', suffix: '%', default: 6, step: 0.5 },
        { key: 'rate', label: 'EPF interest rate', suffix: '%', default: 8.25, step: 0.05, hint: '8.25% was declared for 2025-26' },
    ],
    compute: (v) => {
        const total = Math.max(0, Math.min(60, Math.round(v.n('retire') - v.n('age'))));
        let basic = v.n('basic');
        let balance = v.n('balance');
        let own = 0;
        let employer = 0;
        const split = (pay: number) => {
            const wages = v.s('mode') === 'ceiling' ? Math.min(pay, EPF_WAGE_CEILING) : pay;
            const mine = Math.round(wages * 0.12);
            const pension = Math.round(Math.min(wages, EPF_WAGE_CEILING) * 0.0833);
            return { mine, pension, theirs: mine - pension };
        };
        const now = split(basic);
        const rows: { year: number; balance: number }[] = [];
        for (let year = 1; year <= total; year += 1) {
            const { mine, theirs } = split(basic);
            let interest = 0;
            for (let month = 0; month < 12; month += 1) {
                interest += (balance * v.n('rate')) / 1200;
                balance += mine + theirs;
            }
            balance += interest;
            own += mine * 12;
            employer += theirs * 12;
            basic *= 1 + v.n('raise') / 100;
            rows.push({ year, balance });
        }
        return {
            label: `PF balance at ${v.n('retire')}`,
            value: inr(balance),
            rows: [
                { label: 'You pay each month now', value: inr(now.mine) },
                { label: 'Employer adds to your PF', value: inr(now.theirs) },
                { label: 'Employer adds to your pension (EPS)', value: inr(now.pension) },
                { label: 'Total you will put in', value: inr(own) },
                { label: 'Total from your employer', value: inr(employer) },
                { label: 'Interest', value: inr(balance - own - employer - v.n('balance')), strong: true },
            ],
            table: { caption: 'Balance by age', head: ['Age', 'Balance'], rows: pickYears(rows).map((r) => [String(v.n('age') + r.year), inr(r.balance)]) },
        };
    },
    formula: 'Your share = 12% of PF wages. Employer’s PF share = 12% − 8.33% to pension. Interest is worked out monthly and added once a year.',
    notes: [
        'If your PF was already cut on full basic, the higher limit changes little for you except the pension split. If it was capped at the old ₹15,000, your deduction rose from ₹1,800 to ₹3,000 a month.',
        'Your own contributions above ₹2.5 lakh a year earn taxable interest.',
        'If you joined after September 2014 with pay above the wage limit, you may not be in EPS at all. Then the whole employer share goes to PF and your balance will be higher than shown.',
    ],
    faqs: [
        { question: 'Can I put in more than 12%?', answer: 'Yes. A voluntary contribution (VPF) can go up to all of your basic pay and earns the same rate. Your employer does not have to match it.' },
        { question: 'What happens to my PF when I change jobs?', answer: 'Transfer it with your UAN. Withdrawing before five years of continuous service makes it taxable, while a transfer keeps the service count going.' },
        { question: 'Does the new limit reduce my take-home?', answer: 'If your PF was capped, yes, by up to ₹1,200 a month, and more if your employer’s matching share comes out of your CTC. It goes into your own PF and pension, so it is saved, not lost.' },
    ],
    sources: [{ label: 'EPFO', url: 'https://www.epfindia.gov.in/' }],
};

const nps: ToolDef = {
    title: 'NPS Calculator: Corpus, Lump Sum and Pension Under the New Exit Rules',
    description: 'Work out your NPS corpus at 60, how much you can take in cash under the December 2025 rules, and the monthly pension.',
    intro: 'Since 19 December 2025, private-sector and self-employed subscribers with more than ₹12 lakh can take up to 80% of their NPS as cash and must use only 20% for a pension. The old split was 60:40, which still applies to government employees. Below ₹8 lakh, you can take everything.',
    fields: [
        { key: 'type', label: 'You are', type: 'select', default: 'private', options: [{ value: 'private', label: 'Private sector or self-employed' }, { value: 'government', label: 'A government employee' }] },
        { key: 'monthly', label: 'Monthly contribution (with employer’s)', prefix: '₹', default: 10000, min: 0 },
        { key: 'balance', label: 'NPS balance today', prefix: '₹', default: 0, min: 0 },
        { key: 'age', label: 'Your age', default: 30, min: 18, max: 74 },
        { key: 'retire', label: 'Age when you exit', default: 60, min: 60, max: 85 },
        { key: 'rate', label: 'Expected return a year', suffix: '%', default: 10, step: 0.5 },
        { key: 'step', label: 'Raise contribution each year by', suffix: '%', default: 5, step: 1 },
        { key: 'annuity', label: 'Annuity rate', suffix: '%', default: 6.5, step: 0.1, hint: 'The yearly pension an insurer pays on the amount you hand over' },
    ],
    compute: (v) => {
        const t = Math.max(0, Math.round(v.n('retire') - v.n('age')));
        const plan = sipValue(v.n('monthly'), v.n('rate'), t, v.n('step'));
        const corpus = plan.value + v.n('balance') * Math.pow(1 + v.n('rate') / 1200, t * 12);
        const cash = corpus <= 800000
            ? corpus
            : v.s('type') === 'government'
                ? corpus * 0.6
                : corpus <= 1200000 ? 600000 : corpus * 0.8;
        const pensionPart = corpus - cash;
        return {
            label: `Corpus at ${v.n('retire')}`,
            value: inr(corpus),
            rows: [
                { label: 'You put in', value: inr(plan.invested + v.n('balance')) },
                { label: 'Most you can take in cash', value: inr(cash), strong: true },
                { label: 'Must buy a pension with', value: inr(pensionPart) },
                { label: 'Pension a month', value: inr((pensionPart * v.n('annuity')) / 1200), strong: true },
                { label: 'Pension if you put in 40% instead', value: inr((corpus * 0.4 * v.n('annuity')) / 1200) },
            ],
        };
    },
    formula: 'Corpus = monthly contributions compounded at the expected return. Pension = annuity amount × annuity rate ÷ 12.',
    notes: [
        'Up to 60% of the corpus taken as cash is tax-free. Whether the extra 20% allowed by the new rules is also tax-free had not been made clear when we last checked, so do not plan on it.',
        'The pension is taxed as income each year.',
        'The return is your assumption. NPS money is in shares and bonds, and the result can be lower.',
    ],
    faqs: [
        { question: 'Is NPS useful in the new tax regime?', answer: 'Your own contribution gets no deduction there. Your employer’s contribution does, up to 14% of basic pay plus DA, so asking your employer to route part of your CTC through NPS is where the saving is.' },
        { question: 'Can I take money out before 60?', answer: 'Partly. After three years you can withdraw up to 25% of your own contributions for reasons such as education, marriage, a house or serious illness.' },
    ],
    sources: [{ label: 'PFRDA', url: 'https://www.pfrda.org.in/' }],
};

const gratuity: ToolDef = {
    title: 'Gratuity Calculator Under the New Labour Codes',
    description: 'Work out your gratuity on basic pay or half of total pay, whichever the labour codes require, and the part that is tax-free.',
    intro: 'Gratuity is 15 days’ wages for every year worked: last wages × 15 ÷ 26 × years. The labour codes, in force since 21 November 2025, say allowances above half your pay must be counted as wages. If your basic is under 50% of your pay, your gratuity is now worked out on the higher amount.',
    fields: [
        { key: 'basic', label: 'Last basic pay + DA a month', prefix: '₹', default: 40000, min: 0 },
        { key: 'total', label: 'Total monthly pay', prefix: '₹', default: 100000, min: 0, hint: 'Used for the 50% rule. Enter 0 to skip it.' },
        { key: 'years', label: 'Full years worked', default: 7, min: 0, max: 60 },
        { key: 'months', label: 'Extra months', default: 8, min: 0, max: 11 },
        { key: 'type', label: 'Type of job', type: 'select', default: 'permanent', options: [{ value: 'permanent', label: 'Permanent' }, { value: 'fixed', label: 'Fixed-term contract' }] },
    ],
    compute: (v) => {
        const wages = Math.max(v.n('basic'), v.n('total') / 2);
        const fixed = v.s('type') === 'fixed';
        const served = v.n('years') + v.n('months') / 12;
        const eligible = served >= (fixed ? 1 : 5);
        const counted = fixed ? served : v.n('years') + (v.n('months') > 6 ? 1 : 0);
        const amount = eligible ? (wages * 15 * counted) / 26 : 0;
        const onBasic = eligible ? (v.n('basic') * 15 * counted) / 26 : 0;
        return {
            label: 'Gratuity',
            value: inr(amount),
            warning: eligible ? undefined : `You need ${fixed ? 'one year' : 'five years'} of continuous service. The limit does not apply on death or disablement.`,
            rows: [
                { label: 'Wages used', value: inr(wages) },
                { label: 'Years counted', value: fixed ? counted.toFixed(1) : String(counted) },
                { label: 'On basic pay alone', value: inr(onBasic) },
                { label: 'Extra from the 50% rule', value: inr(amount - onBasic), strong: true },
                { label: 'Tax-free part', value: inr(Math.min(amount, 2000000)) },
            ],
        };
    },
    formula: 'Gratuity = wages × 15 × years ÷ 26, where wages = the higher of basic + DA and half of total pay',
    notes: [
        'More than six extra months counts as a full year. Seven years and eight months is eight years.',
        'The tax-free limit is ₹20 lakh over your whole career for private-sector staff. Government employees pay no tax on gratuity.',
        'How employers treat service from before 21 November 2025 is still being argued. Ask your HR team which wage they use.',
    ],
    faqs: [
        { question: 'Do I get gratuity if I leave after 4 years and 8 months?', answer: 'Some High Courts have accepted 4 years and 240 days as five years, but many employers do not pay it without a dispute. Waiting until the five-year date is safer if you can.' },
        { question: 'When must it be paid?', answer: 'Within 30 days of it becoming due. After that the employer owes interest.' },
        { question: 'Is gratuity part of my CTC?', answer: 'Many companies add about 4.81% of basic to the CTC as gratuity. You do not receive that money monthly, and you lose it if you leave before you qualify.' },
    ],
    sources: [{ label: 'Ministry of Labour & Employment', url: 'https://labour.gov.in/' }],
};

const APY_1000 = [42, 46, 50, 54, 59, 64, 70, 76, 82, 90, 97, 106, 116, 126, 138, 151, 165, 181, 198, 218, 240, 264, 291];
const APY_5000 = [210, 228, 248, 269, 292, 318, 346, 376, 409, 446, 485, 529, 577, 630, 689, 752, 824, 902, 990, 1087, 1196, 1318, 1454];

const apy: ToolDef = {
    title: 'Atal Pension Yojana Calculator: Monthly Contribution by Age',
    description: 'Find the monthly amount for a guaranteed pension of ₹1,000 to ₹5,000 from age 60, and see the full chart by joining age.',
    intro: 'Atal Pension Yojana guarantees ₹1,000 to ₹5,000 a month from age 60. The earlier you join, the less it costs: a ₹5,000 pension takes ₹210 a month if you join at 18, ₹577 at 30 and ₹1,318 at 39.',
    fields: [
        { key: 'age', label: 'Your age', default: 25, min: 18, max: 40 },
        { key: 'pension', label: 'Pension a month', type: 'select', default: '5000', options: [1000, 2000, 3000, 4000, 5000].map((p) => ({ value: String(p), label: inr(p) })) },
    ],
    compute: (v) => {
        const age = Math.round(v.n('age'));
        const pension = v.n('pension');
        if (age < 18 || age > 40) return { label: 'Monthly contribution', value: '–', warning: 'You can join between 18 and 40.' };
        const at = (a: number) => (pension === 1000 ? APY_1000[a - 18] : Math.round((APY_5000[a - 18] * pension) / 5000));
        const monthly = at(age);
        const t = 60 - age;
        return {
            label: 'Monthly contribution',
            value: inr(monthly),
            rows: [
                { label: 'You pay for', value: years(t) },
                { label: 'Total you pay', value: inr(monthly * 12 * t) },
                { label: 'Pension from 60, a year', value: inr(pension * 12), strong: true },
                { label: 'Paid to your nominee after you and your spouse', value: `About ${inr(pension * 170)}` },
            ],
            table: { caption: `Contribution for ${inr(pension)} a month`, head: ['Join at', 'A month'], rows: [18, 20, 22, 25, 28, 30, 32, 35, 38, 40].map((a) => [String(a), inr(at(a))]) },
        };
    },
    formula: 'The contribution is read from the scheme’s chart by joining age. Amounts between ₹1,000 and ₹5,000 are scaled and can differ from the chart by a rupee or two.',
    notes: ['The pension is not raised for inflation. ₹5,000 a month 30 years from now buys roughly what ₹870 buys today at 6% inflation.', 'People who pay income tax have not been able to join since 1 October 2022.'],
    faqs: [
        { question: 'What happens if the subscriber dies?', answer: 'The spouse receives the same pension for life. After both have died, the nominee gets the saved corpus.' },
        { question: 'Can I change the pension amount later?', answer: 'Yes, once a year, up or down. You pay or get back the difference for the earlier years.' },
        { question: 'Can I leave early?', answer: 'Before 60 you get back your own contributions with the interest earned on them, less account charges.' },
    ],
    sources: [{ label: 'PFRDA', url: 'https://www.pfrda.org.in/' }],
};

const salaryHike: ToolDef = {
    title: 'Salary Hike Calculator: What Your Raise Adds to Take-Home Pay',
    description: 'Enter your CTC and hike to see the new CTC, the monthly in-hand change after tax and PF, and whether it beats inflation.',
    intro: 'A 10% hike on ₹12 lakh adds ₹1.2 lakh to your CTC, but not ₹10,000 to your monthly bank credit. PF rises with it, and income tax starts once your gross salary passes ₹12.75 lakh. This shows what actually lands in your account.',
    fields: [
        { key: 'ctc', label: 'Current yearly CTC', prefix: '₹', default: 1200000, min: 0 },
        { key: 'by', label: 'Your raise is', type: 'select', default: 'percent', options: [{ value: 'percent', label: 'A percentage' }, { value: 'newctc', label: 'A new CTC figure' }] },
        { key: 'percent', label: 'Hike', suffix: '%', default: 10, step: 0.5, showIf: (v) => v.s('by') === 'percent' },
        { key: 'newctc', label: 'New yearly CTC', prefix: '₹', default: 1400000, min: 0, showIf: (v) => v.s('by') === 'newctc' },
        { key: 'pf', label: 'PF is cut on', type: 'select', default: 'ceiling', options: [{ value: 'ceiling', label: 'Up to ₹25,000 of pay' }, { value: 'full', label: 'All of basic' }, { value: 'none', label: 'No PF' }] },
        { key: 'inflation', label: 'Inflation', suffix: '%', default: 5, step: 0.5 },
    ],
    compute: (v) => {
        const before = v.n('ctc');
        const after = v.s('by') === 'percent' ? before * (1 + v.n('percent') / 100) : v.n('newctc');
        const rate = before > 0 ? (after / before - 1) * 100 : 0;
        const inHand = (ctc: number) => computeInHand({ ctc, bonus: 0, pfMode: v.s('pf') as PfMode }).inHand;
        const [was, now] = [inHand(before), inHand(after)];
        const real = was > 0 ? ((now / was) / (1 + v.n('inflation') / 100) - 1) * 100 : 0;
        return {
            label: 'Extra in hand, per month',
            value: inr(now - was),
            rows: [
                { label: 'New CTC', value: inr(after) },
                { label: 'CTC hike', value: pct(rate, 1) },
                { label: 'In hand now', value: `${inr(was)} a month` },
                { label: 'In hand after', value: `${inr(now)} a month`, strong: true },
                { label: 'Take-home rise', value: pct(was > 0 ? (now / was - 1) * 100 : 0, 1) },
                { label: 'After inflation', value: pct(real, 1) },
            ],
        };
    },
    formula: 'Hike % = (new CTC − old CTC) ÷ old CTC × 100. In-hand pay = gross − your PF − professional tax − income tax.',
    notes: [`Uses new-regime tax for ${TAX_YEAR}, basic pay at 50% of CTC, no variable pay, and ₹200 a month of professional tax.`, 'If more of the new CTC is variable pay or a joining bonus, the monthly credit will rise by less than this.'],
    faqs: [
        { question: 'What is a normal salary hike in India?', answer: 'Yearly raises have averaged roughly 9% to 10% in recent years, and people changing jobs usually ask for more. Compare your take-home after inflation, not only the percentage in the letter.' },
        { question: 'How do I work out a hike percentage?', answer: 'Subtract the old salary from the new one, divide by the old one and multiply by 100. From ₹8 lakh to ₹10 lakh is 2 ÷ 8 × 100 = 25%.' },
    ],
};

const leaveEncashment: ToolDef = {
    title: 'Leave Encashment Calculator: Amount and Tax-Free Part',
    description: 'Work out what your unused leave is worth and how much of it is exempt from tax when you resign or retire.',
    intro: 'Unused leave is usually paid at basic pay plus DA ÷ 30 for each day. When you leave a private-sector job, up to ₹25 lakh of it over your career can be tax-free. If you encash leave while still working there, all of it is taxed.',
    fields: [
        { key: 'basic', label: 'Basic pay + DA a month (last 10 months’ average)', prefix: '₹', default: 50000, min: 0 },
        { key: 'days', label: 'Unused leave days', default: 60, min: 0 },
        { key: 'years', label: 'Full years worked there', default: 8, min: 0 },
        { key: 'taken', label: 'Leave days used or encashed in all those years', default: 150, min: 0 },
        { key: 'when', label: 'When is it paid?', type: 'select', default: 'leaving', options: [{ value: 'leaving', label: 'On resigning or retiring, private sector' }, { value: 'government', label: 'On retiring, government employee' }, { value: 'working', label: 'While still working there' }] },
        { key: 'used', label: 'Exemption used in earlier jobs', prefix: '₹', default: 0, min: 0, showIf: (v) => v.s('when') === 'leaving' },
        { key: 'slab', label: 'Your slab rate', suffix: '%', default: 20 },
    ],
    compute: (v) => {
        const amount = (v.n('basic') / 30) * v.n('days');
        // For the exemption, leave is counted at no more than 30 days for each full year worked.
        const allowedDays = Math.max(0, v.n('years') * 30 - v.n('taken'));
        const exempt = v.s('when') === 'government'
            ? amount
            : v.s('when') === 'working'
                ? 0
                : Math.max(0, Math.min(amount, 2500000 - v.n('used'), v.n('basic') * 10, (v.n('basic') / 30) * allowedDays));
        const tax = (amount - exempt) * (v.n('slab') / 100) * 1.04;
        return {
            label: 'Leave encashment',
            value: inr(amount),
            rows: [
                { label: 'Tax-free', value: inr(exempt) },
                { label: 'Taxed', value: inr(amount - exempt) },
                { label: 'Tax at your slab', value: inr(tax) },
                { label: 'You keep', value: inr(amount - tax), strong: true },
            ],
        };
    },
    formula: 'Amount = (basic + DA) ÷ 30 × leave days. Tax-free = the lowest of the amount, ₹25 lakh, 10 months’ pay, and leave earned at up to 30 days a year minus leave taken.',
    notes: ['Company policies differ: some divide by 26 instead of 30, and many cap how many days can be encashed. Check yours.', 'The exemption is available in both tax regimes.'],
    faqs: [
        { question: 'Can I get paid for casual or sick leave?', answer: 'Usually not. Most companies encash only earned or privilege leave.' },
        { question: 'Is the ₹25 lakh limit per job?', answer: 'No, it is for your whole career. Anything you claimed at an earlier employer reduces what is left.' },
    ],
};

export const retirementSalaryTools: Record<string, ToolDef> = {
    epf, nps, gratuity, apy, salary_hike: salaryHike, leave_encashment: leaveEncashment,
};
