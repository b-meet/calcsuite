import type { ToolDef } from '../types';
import { emi, inr, pct, pickYears, years } from '../finance';

const SMALL_SAVINGS = [{ label: 'National Savings Institute: interest rates', url: 'https://www.nsiindia.gov.in/' }];
const RATE_DATE = 'Rate for October to December 2026. The government reviews small savings rates every quarter, so check the current one if you are reading this later.';

const carLoan: ToolDef = {
    title: 'Car Loan EMI Calculator: Monthly EMI and Total Cost by Tenure',
    description: 'See the EMI for your on-road price and down payment, and compare what 3, 5 and 7 year loans really cost.',
    intro: 'A longer car loan has a smaller EMI and a bigger bill. On ₹8,00,000 at 9%, five years costs ₹16,607 a month and about ₹1.96 lakh in interest. Seven years drops the EMI to ₹12,871 but adds roughly ₹85,000 to the total.',
    fields: [
        { key: 'price', label: 'On-road price', prefix: '₹', default: 1000000, min: 0 },
        { key: 'down', label: 'Down payment', prefix: '₹', default: 200000, min: 0 },
        { key: 'rate', label: 'Interest rate a year', suffix: '%', default: 9, step: 0.05 },
        { key: 'years', label: 'Loan tenure in years', default: 5, min: 1, max: 8 },
    ],
    compute: (v) => {
        const loan = Math.max(0, v.n('price') - v.n('down'));
        const months = Math.round(v.n('years') * 12);
        const monthly = emi(loan, v.n('rate'), months);
        const total = monthly * months;
        return {
            label: 'Monthly EMI',
            value: inr(monthly),
            rows: [
                { label: 'Loan amount', value: inr(loan) },
                { label: 'Total interest', value: inr(total - loan) },
                { label: 'Car costs you in all', value: inr(total + v.n('down')), strong: true },
            ],
            table: {
                caption: 'Same loan, different tenure',
                head: ['Tenure', 'EMI', 'Interest'],
                rows: [3, 4, 5, 6, 7].map((y) => {
                    const e = emi(loan, v.n('rate'), y * 12);
                    return [years(y), inr(e), inr(e * y * 12 - loan)];
                }),
            },
        };
    },
    formula: 'EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1), where r is the monthly rate and n the number of months',
    notes: ['Ask for the rate as "reducing balance". A 7% flat rate costs about the same as a 12.5% reducing rate over five years.', 'Processing fees and the insurance the dealer bundles in are not part of the EMI. Ask for both in writing.'],
    faqs: [
        { question: 'How much car can I afford?', answer: 'A common guide is to keep all EMIs together under 40% of take-home pay, and the car alone under 10% to 15%. Fuel, insurance and service usually add half as much again to the EMI.' },
        { question: 'Is it worth prepaying a car loan?', answer: 'Usually yes in the first half of the loan, when most of the EMI is interest. Check the foreclosure charge first; for fixed-rate car loans it can be 3% to 6% of what is left.' },
    ],
};

const educationLoan: ToolDef = {
    title: 'Education Loan EMI Calculator with Moratorium Interest',
    description: 'See what your education loan EMI will be after the course ends, including the interest that builds up while you study.',
    intro: 'You usually pay nothing during the course and for 6 to 12 months after it, but interest keeps running. On ₹10,00,000 at 10%, a two-year course plus one year of grace adds ₹3,00,000 before your first EMI. Paying just the interest while you study keeps the loan at its original size.',
    fields: [
        { key: 'amount', label: 'Loan amount', prefix: '₹', default: 1000000, min: 0 },
        { key: 'rate', label: 'Interest rate a year', suffix: '%', default: 10, step: 0.05 },
        { key: 'course', label: 'Course length in months', default: 24, min: 0 },
        { key: 'grace', label: 'Grace period after the course, months', default: 12, min: 0, max: 24 },
        { key: 'years', label: 'Repayment in years', default: 10, min: 1, max: 15 },
        { key: 'pay', label: 'During the course, you will', type: 'select', default: 'none', options: [{ value: 'none', label: 'Pay nothing' }, { value: 'interest', label: 'Pay the interest every month' }] },
    ],
    compute: (v) => {
        const p = v.n('amount');
        const wait = v.n('course') + v.n('grace');
        const built = (p * v.n('rate') * wait) / 1200;
        const paying = v.s('pay') === 'interest';
        const start = paying ? p : p + built;
        const n = v.n('years') * 12;
        const monthly = emi(start, v.n('rate'), n);
        const paid = monthly * n + (paying ? built : 0);
        return {
            label: 'EMI once repayment starts',
            value: inr(monthly),
            rows: [
                { label: paying ? 'You pay while studying, per month' : 'Interest added before the first EMI', value: inr(paying ? built / (wait || 1) : built) },
                { label: 'Loan when EMIs start', value: inr(start) },
                { label: 'Total repaid', value: inr(paid), strong: true },
                { label: 'Total interest', value: inr(paid - p) },
            ],
        };
    },
    formula: 'Loan at EMI start = amount + amount × rate × (course + grace months) ÷ 12, then the normal EMI formula',
    notes: ['This assumes the full loan is released on day one. Banks usually release it term by term, so your real interest during the course will be a little lower.', 'Most banks charge simple interest during the moratorium. Ask yours, because monthly compounding costs more.'],
    faqs: [
        { question: 'Is education loan interest tax deductible?', answer: 'Yes, in the old regime only. The full interest (old Section 80E) is deductible for up to eight years from when you start repaying, with no upper limit. The new regime does not allow it.' },
        { question: 'Do I need collateral?', answer: 'Many banks lend smaller amounts without collateral and ask for a co-applicant above that. The PM Vidyalaxmi scheme offers collateral-free loans for students admitted to listed institutions.' },
    ],
};

const ssy: ToolDef = {
    title: 'Sukanya Samriddhi Yojana Calculator: SSY Maturity at 8.2%',
    description: 'See what your yearly SSY deposits become when the account matures after 21 years, with the interest shown year by year.',
    intro: 'You deposit for 15 years and the account matures 21 years after opening. At 8.2%, ₹1,50,000 a year (₹22.5 lakh in all) grows to about ₹71.8 lakh, and none of it is taxed. The last six years earn interest with no new deposits.',
    fields: [
        { key: 'yearly', label: 'Yearly deposit', prefix: '₹', default: 150000, min: 250, max: 150000, hint: 'Between ₹250 and ₹1,50,000 a year' },
        { key: 'rate', label: 'Interest rate', suffix: '%', default: 8.2, step: 0.1 },
        { key: 'age', label: 'Your daughter’s age now', default: 3, min: 0, max: 10 },
    ],
    compute: (v) => {
        const yearly = Math.min(v.n('yearly'), 150000);
        let balance = 0;
        let paid = 0;
        const rows: { year: number; paid: number; balance: number }[] = [];
        for (let year = 1; year <= 21; year += 1) {
            if (year <= 15) {
                balance += yearly;
                paid += yearly;
            }
            balance *= 1 + v.n('rate') / 100;
            rows.push({ year, paid, balance });
        }
        return {
            label: 'Maturity amount',
            value: inr(balance),
            sub: `When she is ${v.n('age') + 21}`,
            warning: v.n('age') > 10 ? 'The account can only be opened before she turns 10.' : v.n('yearly') > 150000 ? 'Deposits above ₹1,50,000 a year earn no interest, so the limit is used here.' : undefined,
            rows: [
                { label: 'You put in', value: inr(paid) },
                { label: 'Interest earned, tax-free', value: inr(balance - paid), strong: true },
            ],
            table: { caption: 'Year by year', head: ['Year', 'Deposited', 'Balance'], rows: pickYears(rows).map((r) => [String(r.year), inr(r.paid), inr(r.balance)]) },
        };
    },
    formula: 'Each year: Balance = (Balance + deposit) × (1 + rate). Deposits stop after year 15.',
    notes: [RATE_DATE, 'Interest is worked out on the lowest balance between the 5th and the end of each month. This assumes you deposit in the first days of April.'],
    faqs: [
        { question: 'Can I withdraw for her education?', answer: 'Yes. Once she turns 18 or passes Class 10, you can take out up to half of the previous year’s balance for higher education.' },
        { question: 'What if I miss a year?', answer: 'The account becomes inactive. You can revive it by paying ₹50 for each missed year plus the ₹250 minimum for that year.' },
    ],
    sources: SMALL_SAVINGS,
};

const nsc: ToolDef = {
    title: 'NSC Calculator: Maturity Value and Yearly Interest at 7.7%',
    description: 'Find the 5-year maturity value of a National Savings Certificate, and the yearly interest to declare in your return.',
    intro: 'NSC pays 7.7% compounded yearly and gives everything back at the end of five years. ₹1,00,000 becomes ₹1,44,903. The interest is taxable each year even though you have not received it, which is the part people forget.',
    fields: [
        { key: 'amount', label: 'Amount', prefix: '₹', default: 100000, min: 1000, hint: 'Minimum ₹1,000, no upper limit' },
        { key: 'rate', label: 'Interest rate', suffix: '%', default: 7.7, step: 0.1 },
    ],
    compute: (v) => {
        const p = v.n('amount');
        const r = v.n('rate') / 100;
        const rows = [1, 2, 3, 4, 5].map((y) => ({ y, interest: p * Math.pow(1 + r, y - 1) * r, value: p * Math.pow(1 + r, y) }));
        const value = rows[4].value;
        return {
            label: 'You get after 5 years',
            value: inr(value),
            rows: [{ label: 'You put in', value: inr(p) }, { label: 'Interest', value: inr(value - p), strong: true }],
            table: { caption: 'Interest to declare each year', head: ['Year', 'Interest', 'Value'], rows: rows.map((x) => [String(x.y), inr(x.interest), inr(x.value)]) },
        };
    },
    formula: 'Maturity = Amount × (1 + rate)^5',
    notes: [RATE_DATE, 'The rate is fixed on the day you buy, for all five years.', 'In the old regime, the amount counts towards 80C, and so does the interest reinvested in the first four years. The new regime has no 80C.'],
    faqs: [
        { question: 'Can I break an NSC early?', answer: 'Not normally. It is allowed only on the holder’s death, by court order, or when a pledgee forfeits it.' },
        { question: 'Is TDS cut on NSC?', answer: 'No. You have to declare the interest yourself under income from other sources.' },
    ],
    sources: SMALL_SAVINGS,
};

const scss: ToolDef = {
    title: 'SCSS Calculator: Quarterly Income from the Senior Citizens Scheme',
    description: 'Work out the quarterly payout from the Senior Citizens Savings Scheme at 8.2%, for one account or a couple.',
    intro: 'SCSS pays 8.2% a year, credited every quarter. The maximum deposit of ₹30 lakh gives ₹61,500 every three months. A husband and wife who both qualify can hold ₹30 lakh each and receive ₹1,23,000 a quarter.',
    fields: [
        { key: 'amount', label: 'Deposit per person', prefix: '₹', default: 1500000, min: 1000, max: 3000000, hint: 'Up to ₹30,00,000 each' },
        { key: 'rate', label: 'Interest rate', suffix: '%', default: 8.2, step: 0.1 },
        { key: 'people', label: 'Accounts', type: 'select', default: '1', options: [{ value: '1', label: 'One person' }, { value: '2', label: 'Husband and wife, one each' }] },
    ],
    compute: (v) => {
        const each = Math.min(v.n('amount'), 3000000);
        const quarter = Math.round((each * v.n('rate')) / 400) * v.n('people');
        return {
            label: 'Paid every quarter',
            value: inr(quarter),
            warning: v.n('amount') > 3000000 ? 'The limit is ₹30 lakh per person, so that is used here.' : undefined,
            rows: [
                { label: 'Works out to, per month', value: inr(quarter / 3) },
                { label: 'Per year', value: inr(quarter * 4) },
                { label: 'Interest over 5 years', value: inr(quarter * 20) },
                { label: 'Deposit returned at the end', value: inr(each * v.n('people')), strong: true },
            ],
        };
    },
    formula: 'Quarterly interest = Deposit × rate ÷ 4',
    notes: [RATE_DATE, 'Your rate is fixed on the day you deposit, for the full five years. You can then extend in blocks of three years at the rate on that date.', 'Interest is taxable. TDS applies above ₹1,00,000 a year unless you submit a no-tax declaration.'],
    faqs: [
        { question: 'Who can open an SCSS account?', answer: 'Anyone aged 60 or over. People aged 55 to 60 who have retired can also join within one month of receiving their retirement benefits, as can retired defence staff from 50.' },
        { question: 'What does it cost to close early?', answer: 'Before one year, any interest already paid is taken back. Between one and two years, 1.5% of the deposit is deducted, and after two years, 1%.' },
    ],
    sources: SMALL_SAVINGS,
};

const kvp: ToolDef = {
    title: 'KVP Calculator: When Will Kisan Vikas Patra Double Your Money?',
    description: 'Find your Kisan Vikas Patra doubling date and compare the final amount with a taxed FD.',
    intro: 'Kisan Vikas Patra doubles your money in 115 months (9 years 7 months) at the current 7.5%. ₹1,00,000 bought today pays ₹2,00,000 at the end. There is no maximum, no tax benefit, and the interest is taxable.',
    fields: [
        { key: 'amount', label: 'Amount', prefix: '₹', default: 100000, min: 1000 },
        { key: 'rate', label: 'Interest rate', suffix: '%', default: 7.5, step: 0.1 },
        { key: 'slab', label: 'Your slab rate', suffix: '%', default: 20, min: 0, max: 30 },
    ],
    compute: (v) => {
        const p = v.n('amount');
        const r = v.n('rate') / 100;
        if (r <= 0) return { label: 'Doubles in', value: '–', warning: 'Enter a rate above zero.' };
        const months = Math.round((Math.log(2) / Math.log(1 + r)) * 12);
        const tax = p * (v.n('slab') / 100) * 1.04;
        return {
            label: 'Doubles in',
            value: `${months} months`,
            sub: `${Math.floor(months / 12)} years ${months % 12} months`,
            rows: [
                { label: 'You get', value: inr(p * 2) },
                { label: 'Tax on the interest at your slab', value: inr(tax) },
                { label: 'What you keep', value: inr(p * 2 - tax), strong: true },
                { label: 'Return after tax, per year', value: pct((Math.pow((p * 2 - tax) / p, 12 / months) - 1) * 100) },
            ],
        };
    },
    formula: 'Months to double = ln(2) ÷ ln(1 + rate) × 12',
    notes: [RATE_DATE, 'The rate and doubling period are fixed on the day you buy.'],
    faqs: [
        { question: 'Can I take the money out earlier?', answer: 'Yes, after 2 years and 6 months, at the value printed for that stage. Before that it is allowed only on death or by court order.' },
        { question: 'KVP or NSC?', answer: 'NSC pays slightly more (7.7%) and locks money for five years. KVP suits you if you want a longer fixed rate and an exit after 30 months.' },
    ],
    sources: SMALL_SAVINGS,
};

/** RBI's loan-to-value ceilings for gold loans, in force from 1 April 2026. */
function maxGoldLoan(value: number) {
    const small = Math.min(value * 0.85, 250000);
    const middle = Math.min(value * 0.8, 500000);
    const large = value * 0.75;
    if (large > 500000) return { limit: large, ltv: 75 };
    if (middle > 250000) return { limit: middle, ltv: 80 };
    return { limit: small, ltv: 85 };
}

const goldLoan: ToolDef = {
    title: 'Gold Loan Calculator: Loan per Gram Under the 2026 RBI Limits',
    description: 'Enter weight and purity to see the most a lender can give you under RBI’s 85%, 80% and 75% limits, and what the loan costs.',
    intro: 'Since 1 April 2026, lenders can give up to 85% of your gold’s value on loans up to ₹2.5 lakh, 80% up to ₹5 lakh, and 75% above that. With 24K gold at ₹12,600 a gram, 20 grams of 22K jewellery is worth about ₹2.31 lakh and can fetch up to about ₹1.96 lakh.',
    fields: [
        { key: 'weight', label: 'Net gold weight', suffix: 'g', default: 20, min: 0, step: 0.1, hint: 'Leave out stones, beads and the clasp screw' },
        { key: 'purity', label: 'Purity', type: 'select', default: '22', options: [{ value: '24', label: '24K' }, { value: '22', label: '22K (916)' }, { value: '20', label: '20K' }, { value: '18', label: '18K (750)' }] },
        { key: 'price', label: '24K gold price per gram', prefix: '₹', default: 12600, min: 0, hint: 'Around ₹12,600 on 29 December 2026. Put in today’s price.' },
        { key: 'want', label: 'Loan you want', prefix: '₹', default: 0, min: 0, hint: 'Leave at 0 for the maximum' },
        { key: 'rate', label: 'Interest rate a year', suffix: '%', default: 10, step: 0.1 },
        { key: 'months', label: 'Months', default: 12, min: 1, max: 36 },
        { key: 'mode', label: 'How you repay', type: 'select', default: 'emi', options: [{ value: 'emi', label: 'Monthly EMI' }, { value: 'interest', label: 'Interest monthly, loan at the end' }, { value: 'bullet', label: 'Everything at the end' }] },
    ],
    compute: (v) => {
        const perGram = (v.n('price') * v.n('purity')) / 24;
        const value = perGram * v.n('weight');
        const months = v.n('months');
        const { limit, ltv } = maxGoldLoan(value);
        // For bullet loans the limit is checked against what you owe at the end, interest included.
        const cap = v.s('mode') === 'bullet' ? limit / (1 + (v.n('rate') * months) / 1200) : limit;
        const loan = v.n('want') > 0 ? Math.min(v.n('want'), cap) : cap;
        const monthlyInterest = (loan * v.n('rate')) / 1200;
        const monthly = v.s('mode') === 'emi' ? emi(loan, v.n('rate'), months) : v.s('mode') === 'interest' ? monthlyInterest : 0;
        const interest = v.s('mode') === 'emi' ? monthly * months - loan : monthlyInterest * months;
        const warning = v.n('want') > cap
            ? `A lender can give at most ${inr(cap)} on this gold.`
            : v.s('mode') === 'bullet' && months > 12
                ? 'Loans repaid in one go at the end are limited to 12 months for personal use.'
                : undefined;
        return {
            label: v.n('want') > 0 && v.n('want') <= cap ? 'Your loan' : 'Most you can borrow',
            value: inr(loan),
            sub: `${inr(v.n('weight') ? loan / v.n('weight') : 0)} per gram`,
            warning,
            rows: [
                { label: 'Value of your gold', value: inr(value) },
                { label: 'RBI limit for this size', value: `${ltv}%` },
                ...(monthly ? [{ label: v.s('mode') === 'emi' ? 'EMI' : 'Interest each month', value: inr(monthly) }] : []),
                { label: 'Total interest', value: inr(interest) },
                { label: 'Total to repay', value: inr(loan + interest), strong: true },
            ],
        };
    },
    formula: 'Gold value = weight × 24K price × karat ÷ 24. Maximum loan = gold value × LTV limit.',
    notes: [
        'Lenders use the lower of the 30-day average and the previous day’s closing price, and many offer less than the RBI limit. Treat this as the ceiling, not a quote.',
        'Making charges and stones add nothing to the loan value, even though you paid for them.',
        'Compare the yearly rate, not the "per month" figure in the advert: 1.5% a month is 18% a year.',
    ],
    faqs: [
        { question: 'How much loan can I get for 10 grams of gold?', answer: 'With 24K gold at ₹12,600 a gram, 10 grams of 22K is worth about ₹1,15,500, and the 85% limit allows a loan of up to about ₹98,000. Change the price above to today’s rate for the current figure.' },
        { question: 'What happens if gold prices fall?', answer: 'The lender can ask you to pay part of the loan or add gold if the loan crosses the limit. If you do not, and after notice, it can auction the gold and must return anything left over to you.' },
        { question: 'When do I get my gold back?', answer: 'RBI rules say the lender must return it on the day you repay in full, or within seven working days. If the delay is its fault, it owes you ₹5,000 for each extra day.' },
        { question: 'Will a gold loan affect my credit score?', answer: 'Yes. It is reported like any other loan. Paying on time helps, and an auction is recorded as a default.' },
    ],
    sources: [{ label: 'RBI: Lending Against Gold and Silver Collateral Directions, 2025', url: 'https://www.rbi.org.in/' }],
};

export const bankingTools: Record<string, ToolDef> = {
    car_loan_emi: carLoan, education_loan_emi: educationLoan, sukanya_samriddhi: ssy, nsc, scss, kvp, gold_loan: goldLoan,
};
