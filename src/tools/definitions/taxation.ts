import type { ToolDef } from '../types';
import { inr } from '../finance';
import { TAX_YEAR, taxOnSalary, taxOnTaxableIncome } from '../../utils/indiaTax';

/** Main resident rates under section 393 of the Income-tax Act, 2025, tax year 2026-27. */
const TDS_TYPES: { value: string; label: string; rate: number; limit: number; per: string }[] = [
    { value: 'interest', label: 'Bank or post office interest', rate: 10, limit: 50000, per: 'a year' },
    { value: 'interest-senior', label: 'Bank interest, senior citizen', rate: 10, limit: 100000, per: 'a year' },
    { value: 'professional', label: 'Professional fees', rate: 10, limit: 50000, per: 'a year' },
    { value: 'technical', label: 'Technical services', rate: 2, limit: 50000, per: 'a year' },
    { value: 'rent', label: 'Rent on land, building or furniture', rate: 10, limit: 50000, per: 'a month' },
    { value: 'rent-individual', label: 'House rent paid by an individual', rate: 2, limit: 50000, per: 'a month' },
    { value: 'commission', label: 'Commission or brokerage', rate: 2, limit: 20000, per: 'a year' },
    { value: 'contractor-individual', label: 'Contractor (individual or HUF)', rate: 1, limit: 30000, per: 'a payment, or ₹1,00,000 a year' },
    { value: 'contractor', label: 'Contractor (company or firm)', rate: 2, limit: 30000, per: 'a payment, or ₹1,00,000 a year' },
    { value: 'dividend', label: 'Dividend', rate: 10, limit: 10000, per: 'a year' },
    { value: 'property', label: 'Buying property', rate: 1, limit: 5000000, per: 'a property' },
];

const tds: ToolDef = {
    title: `TDS Calculator ${TAX_YEAR}: Rent, Fees, Interest and Contractors`,
    description: 'Pick the payment type to see the TDS rate, the limit below which nothing is deducted, and the amount to pay out.',
    intro: 'TDS is deducted only when a payment crosses the limit for its type. Professional fees above ₹50,000 a year lose 10%, commission above ₹20,000 loses 2%, and payments to an individual contractor above ₹30,000 lose 1%. Without a PAN, the rate is usually 20%.',
    fields: [
        { key: 'type', label: 'Type of payment', type: 'select', default: 'professional', options: TDS_TYPES.map(({ value, label }) => ({ value, label })) },
        { key: 'amount', label: 'Amount', prefix: '₹', default: 100000, min: 0, hint: 'Leave out GST if it is shown separately on the bill.' },
        { key: 'pan', label: 'Has the receiver given a PAN?', type: 'select', default: 'yes', options: [{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }] },
    ],
    compute: (v) => {
        const type = TDS_TYPES.find((t) => t.value === v.s('type')) ?? TDS_TYPES[0];
        const amount = v.n('amount');
        const applies = type.value === 'property' ? amount >= type.limit : amount > type.limit;
        const rate = !applies ? 0 : v.s('pan') === 'no' ? 20 : type.rate;
        const tax = (amount * rate) / 100;
        return {
            label: 'TDS to deduct',
            value: inr(tax),
            sub: applies ? `${rate}% of ${inr(amount)}` : `Below the limit of ${inr(type.limit)} ${type.per}`,
            rows: [
                { label: 'Normal rate', value: `${type.rate}%` },
                { label: 'Limit', value: `${inr(type.limit)} ${type.per}` },
                { label: 'Pay to the receiver', value: inr(amount - tax), strong: true },
            ],
        };
    },
    formula: 'TDS = payment × rate, once the payment is above the limit',
    notes: [
        'The limit is per person per year for most types, so add up what you have already paid them this year.',
        'Rates are for payments to residents. Since 1 April 2026 these rules sit in section 393 of the Income-tax Act, 2025, which replaced the old 194-series sections.',
        'Salary TDS works differently: your employer spreads your estimated yearly tax over the remaining months.',
    ],
    faqs: [
        { question: 'How do I get TDS back?', answer: 'File your income tax return. TDS is credited against your tax for the year, and anything extra is refunded to your bank account. Check Form 26AS or the AIS first to confirm the deduction was reported.' },
        { question: 'Can I stop the bank deducting TDS on my FD?', answer: 'Yes, if your total tax for the year is zero. Submit the self-declaration form (previously 15G or 15H) at the start of the year or when you open the deposit.' },
    ],
    sources: [{ label: 'Income Tax Department', url: 'https://www.incometax.gov.in/' }],
};

const DUE_DATES = [
    { date: '15 June 2026', share: 0.15 },
    { date: '15 September 2026', share: 0.45 },
    { date: '15 December 2026', share: 0.75 },
    { date: '15 March 2027', share: 1 },
];

const advanceTax: ToolDef = {
    title: `Advance Tax Calculator ${TAX_YEAR}: What to Pay by 15 March 2027`,
    description: 'Estimate your tax for the year, subtract TDS, and see each advance tax instalment with its due date.',
    intro: 'If you will owe ₹10,000 or more after TDS, you must pay in instalments: 15% by 15 June, 45% by 15 September, 75% by 15 December and 100% by 15 March 2027. Freelancers, traders and landlords are the ones who usually miss this, because nobody deducts it for them.',
    fields: [
        { key: 'salary', label: 'Salary for the year', prefix: '₹', default: 0, min: 0 },
        { key: 'other', label: 'Other income (business, freelance, rent, interest)', prefix: '₹', default: 1800000, min: 0, hint: 'After expenses. Leave out capital gains on shares; they have their own rates.' },
        { key: 'tds', label: 'TDS already deducted or expected', prefix: '₹', default: 60000, min: 0 },
        { key: 'paid', label: 'Advance tax already paid', prefix: '₹', default: 0, min: 0 },
    ],
    compute: (v) => {
        const total = taxOnTaxableIncome(Math.max(0, v.n('salary') - 75000) + v.n('other')).total;
        const due = Math.max(0, total - v.n('tds'));
        const needed = due >= 10000;
        return {
            label: 'Still to pay by 15 March 2027',
            value: inr(needed ? Math.max(0, due - v.n('paid')) : 0),
            sub: needed ? undefined : 'Your tax after TDS is under ₹10,000, so advance tax does not apply.',
            rows: [
                { label: 'Tax for the year, new regime', value: inr(total) },
                { label: 'Less TDS', value: `− ${inr(v.n('tds'))}` },
                { label: 'Advance tax for the year', value: inr(needed ? due : 0), strong: true },
            ],
            table: needed
                ? { caption: 'Instalments', head: ['Due by', 'Total paid by then'], rows: DUE_DATES.map((d) => [d.date, `${inr(due * d.share)} (${d.share * 100}%)`]) }
                : undefined,
        };
    },
    formula: 'Advance tax = tax for the year − TDS. Instalments are cumulative: 15%, 45%, 75%, 100%.',
    notes: [
        'Missed an earlier date? Pay the shortfall now. Interest is 1% a month on what was late, so waiting only adds to it.',
        'If you use presumptive taxation, you can pay the whole amount in one go by 15 March.',
        'Tax paid by 31 March 2027 still counts as advance tax for the year.',
    ],
    faqs: [
        { question: 'Do salaried people need to pay advance tax?', answer: 'Only if other income leaves ₹10,000 or more unpaid after TDS. You can also tell your employer about the other income and have it covered through salary TDS.' },
        { question: 'Do senior citizens pay advance tax?', answer: 'Residents aged 60 or over with no business or professional income are exempt. They pay any balance when filing the return.' },
    ],
    sources: [{ label: 'Income Tax Department: e-Pay Tax', url: 'https://www.incometax.gov.in/' }],
};

const taxSaving: ToolDef = {
    title: `Tax Saving Calculator ${TAX_YEAR}: Old vs New Regime on Your Salary`,
    description: 'Enter your salary and deductions to see which tax regime costs less, and how much more you would need to invest for the old one to win.',
    intro: 'Deductions such as 80C, 80D, HRA and home loan interest only count in the old regime. The new regime has lower rates and no tax on salaries up to ₹12.75 lakh, so for most people it now wins unless they have a large HRA claim or a home loan. Put in your numbers before you lock money away.',
    fields: [
        { key: 'salary', label: 'Yearly gross salary', prefix: '₹', default: 1800000, min: 0 },
        { key: 'c80', label: '80C (EPF, PPF, ELSS, insurance, home loan principal)', prefix: '₹', default: 150000, min: 0, hint: 'Counted up to ₹1,50,000' },
        { key: 'd80', label: '80D health insurance premium', prefix: '₹', default: 25000, min: 0 },
        { key: 'nps', label: 'Your own extra NPS (80CCD(1B))', prefix: '₹', default: 0, min: 0, hint: 'Counted up to ₹50,000' },
        { key: 'hra', label: 'HRA exemption', prefix: '₹', default: 0, min: 0 },
        { key: 'home', label: 'Home loan interest', prefix: '₹', default: 0, min: 0, hint: 'Counted up to ₹2,00,000 for a home you live in' },
    ],
    compute: (v) => {
        const salary = v.n('salary');
        const deductions = Math.min(v.n('c80'), 150000) + v.n('d80') + Math.min(v.n('nps'), 50000) + v.n('hra') + Math.min(v.n('home'), 200000);
        const newTax = taxOnSalary(salary).total;
        const oldTax = taxOnSalary(salary, { regime: 'old', deductions }).total;
        let breakEven = 0;
        while (breakEven < salary && taxOnSalary(salary, { regime: 'old', deductions: breakEven }).total > newTax) breakEven += 5000;
        const better = newTax <= oldTax ? 'New regime' : 'Old regime';
        return {
            label: 'Pay less with the',
            value: better,
            sub: newTax === oldTax ? 'Both cost the same' : `Saves ${inr(Math.abs(newTax - oldTax))} this year`,
            rows: [
                { label: 'Tax in the new regime', value: inr(newTax) },
                { label: 'Tax in the old regime', value: inr(oldTax) },
                { label: 'Your deductions', value: inr(deductions) },
                { label: 'Deductions needed for the old regime to win', value: newTax === 0 ? 'Not possible' : `About ${inr(breakEven)}`, strong: true },
            ],
        };
    },
    formula: 'Tax in each regime = slab tax on (salary − standard deduction − allowed deductions) − rebate + 4% cess',
    notes: [
        'Standard deduction is ₹75,000 in the new regime and ₹50,000 in the old one.',
        'Your employer’s contribution to NPS is deductible in both regimes and is not included here.',
        'Investments count for this tax year only if made by 31 March 2027.',
    ],
    faqs: [
        { question: 'Can I choose the old regime when I file, even if my employer used the new one?', answer: 'Yes, if you have no business income. You can pick either regime in the return each year, as long as you file by the due date. If too much was deducted, you get a refund.' },
        { question: 'Should I buy insurance or ELSS just to save tax?', answer: 'Only if you would want it without the tax benefit. Check the last row first: if your deductions cannot realistically reach that number, a rushed March investment saves you nothing.' },
    ],
    sources: [{ label: 'Income Tax Department', url: 'https://www.incometax.gov.in/' }],
};

export const taxationTools: Record<string, ToolDef> = { tds, advance_tax: advanceTax, tax_saving: taxSaving };
