import type { ToolDef } from '../types';
import { inr, inr2, pct, pickYears, sipValue, solveRate, years } from '../finance';

/** NSE charges by segment. Percentages are of turnover, or of premium for options. */
const SEGMENTS = {
    delivery: { stt: [0.1, 0.1], exchange: 0.00307, stamp: 0.015 },
    intraday: { stt: [0, 0.025], exchange: 0.00307, stamp: 0.003 },
    futures: { stt: [0, 0.05], exchange: 0.00183, stamp: 0.002 },
    options: { stt: [0, 0.15], exchange: 0.03553, stamp: 0.003 },
} as const;

const brokerage: ToolDef = {
    title: 'Brokerage Calculator: STT, GST and Break-Even on Every Trade',
    description: 'See every charge on a delivery, intraday, futures or options trade, your real profit, and the price move you need to break even.',
    intro: 'Zero brokerage does not mean zero cost. STT, exchange fees, stamp duty and GST are charged on every trade, win or lose. Buying and selling one options lot worth ₹15,000 with ₹20 orders costs about ₹85, so the premium must move by more than 1 rupee a share on a 65-share lot before you make anything.',
    fields: [
        { key: 'segment', label: 'What are you trading?', type: 'select', default: 'options', options: [{ value: 'delivery', label: 'Shares, delivery' }, { value: 'intraday', label: 'Shares, intraday' }, { value: 'futures', label: 'Futures' }, { value: 'options', label: 'Options' }] },
        { key: 'buy', label: 'Buy price', prefix: '₹', default: 230, min: 0 },
        { key: 'sell', label: 'Sell price', prefix: '₹', default: 240, min: 0 },
        { key: 'qty', label: 'Quantity', default: 65, min: 0, hint: 'Shares, or lots × lot size' },
        { key: 'fee', label: 'Brokerage per order', prefix: '₹', default: 20, min: 0, hint: 'You pay it twice: once to buy, once to sell' },
        { key: 'trades', label: 'Trades like this a month', default: 20, min: 0 },
    ],
    compute: (v) => {
        const seg = SEGMENTS[v.s('segment') as keyof typeof SEGMENTS] ?? SEGMENTS.options;
        const qty = v.n('qty');
        const cost = (sell: number) => {
            const buyValue = v.n('buy') * qty;
            const sellValue = sell * qty;
            const turnover = buyValue + sellValue;
            const brokerageFee = v.n('fee') * 2;
            const stt = (buyValue * seg.stt[0] + sellValue * seg.stt[1]) / 100;
            const exchange = (turnover * seg.exchange) / 100;
            const sebi = turnover / 1e6;
            const stamp = (buyValue * seg.stamp) / 100;
            const gst = (brokerageFee + exchange + sebi) * 0.18;
            return { brokerageFee, stt, exchange: exchange + sebi, stamp, gst, total: brokerageFee + stt + exchange + sebi + stamp + gst };
        };
        const c = cost(v.n('sell'));
        const gross = (v.n('sell') - v.n('buy')) * qty;
        const net = gross - c.total;
        const breakEven = qty > 0 ? solveRate((p) => (p - v.n('buy')) * qty - cost(p).total, 0, v.n('buy') * 10 + 1000) : null;
        return {
            label: net < 0 ? 'Loss after charges' : 'Profit after charges',
            value: inr2(net),
            rows: [
                { label: 'Before charges', value: inr2(gross) },
                { label: 'Brokerage', value: inr2(c.brokerageFee) },
                { label: 'STT', value: inr2(c.stt) },
                { label: 'Exchange and SEBI fees', value: inr2(c.exchange) },
                { label: 'Stamp duty', value: inr2(c.stamp) },
                { label: 'GST', value: inr2(c.gst) },
                { label: 'Total charges', value: inr2(c.total), strong: true },
                { label: 'Sell above this to break even', value: breakEven === null ? '–' : inr2(breakEven), strong: true },
                { label: 'Charges over a month of these trades', value: inr(c.total * v.n('trades')) },
            ],
        };
    },
    formula: 'Net = (sell − buy) × quantity − brokerage − STT − exchange fees − SEBI fee − stamp duty − GST at 18% on brokerage and fees',
    notes: [
        'Uses NSE rates. BSE and MCX charge different exchange fees.',
        'Delivery sales also carry a depository charge of roughly ₹13 to ₹20 per stock per day, which is not included.',
        'Options that expire in the money are charged STT differently, on the intrinsic value.',
    ],
    faqs: [
        { question: 'Do these charges matter?', answer: 'Over many trades, yes. SEBI’s study of 2025-26 found individual futures and options traders paid about ₹25,000 crore in transaction costs, and nearly 88% of them lost money overall.' },
        { question: 'Can I set these costs off against tax?', answer: 'For futures, options and intraday, brokerage and most charges are business expenses. For capital gains on shares, brokerage counts as a cost but STT does not.' },
    ],
    sources: [{ label: 'NSE India', url: 'https://www.nseindia.com/' }, { label: 'SEBI', url: 'https://www.sebi.gov.in/' }],
};

const margin: ToolDef = {
    title: 'Margin Calculator: Leverage, Position Size and Risk',
    description: 'See how big a position your margin buys, what a 1% move does to your money, and the move that would wipe it out.',
    intro: 'Margin lets you hold a position larger than your cash, and losses are on the full position. With 20% margin you have 5 times leverage, so a 4% move against you takes 20% of your money.',
    fields: [
        { key: 'capital', label: 'Your money', prefix: '₹', default: 100000, min: 0 },
        { key: 'margin', label: 'Margin required', suffix: '%', default: 20, min: 1, max: 100, hint: 'Your broker shows this for each stock or contract' },
        { key: 'price', label: 'Price', prefix: '₹', default: 500, min: 0 },
        { key: 'stop', label: 'Stop-loss distance', suffix: '%', default: 2, min: 0, step: 0.1 },
        { key: 'risk', label: 'Most you want to lose on a trade', suffix: '%', default: 1, min: 0, step: 0.1, hint: 'Percent of your money' },
    ],
    compute: (v) => {
        const need = Math.max(1, v.n('margin'));
        const position = (v.n('capital') * 100) / need;
        const price = v.n('price');
        const maxQty = price > 0 ? Math.floor(position / price) : 0;
        const riskMoney = (v.n('capital') * v.n('risk')) / 100;
        const perShare = (price * v.n('stop')) / 100;
        const safeQty = perShare > 0 ? Math.min(maxQty, Math.floor(riskMoney / perShare)) : 0;
        return {
            label: 'Largest position',
            value: inr(position),
            sub: `${(100 / need).toFixed(1)}× your money`,
            rows: [
                { label: 'Shares you could buy', value: maxQty.toLocaleString('en-IN') },
                { label: 'A 1% move changes your money by', value: inr(position / 100) },
                { label: 'A move against you that takes all of it', value: pct(need, 1) },
                { label: `Shares that keep a stop-out to ${v.n('risk')}%`, value: safeQty.toLocaleString('en-IN'), strong: true },
            ],
        };
    },
    formula: 'Position = your money ÷ margin %. Shares for your risk limit = (money × risk %) ÷ (price × stop %).',
    notes: ['Exchanges raise margins when markets are volatile, sometimes mid-trade. If you fall short, the broker can close your position.', 'A stop-loss does not protect you from a price gap overnight.'],
    faqs: [
        { question: 'Why size by risk and not by margin?', answer: 'The margin tells you the most you can hold. It says nothing about what you can afford to lose. Working back from your stop-loss gives a size you can be wrong on many times.' },
        { question: 'What is a margin call?', answer: 'A demand to add money because losses have eaten into the required margin. In India, brokers can square off your position if you do not add it in time.' },
    ],
};

const ASSETS: Record<string, { label: string; rate: number; life: number }> = {
    computer: { label: 'Computers and software', rate: 40, life: 3 },
    machinery: { label: 'Machinery and equipment', rate: 15, life: 15 },
    vehicle: { label: 'Cars', rate: 15, life: 8 },
    furniture: { label: 'Furniture and fittings', rate: 10, life: 10 },
    building: { label: 'Office or factory building', rate: 10, life: 30 },
    intangible: { label: 'Licences, patents, trademarks', rate: 25, life: 10 },
};

const depreciation: ToolDef = {
    title: 'Depreciation Calculator: Income Tax Rates and Straight-Line Method',
    description: 'Work out yearly depreciation on a computer, car, machine or furniture with the income tax rate, or the straight-line method.',
    intro: 'For income tax, assets lose a fixed percentage of their remaining value each year: 40% for computers, 15% for machinery and cars, 10% for furniture. If you used the asset for under 180 days in the year you bought it, you claim half that rate for the first year.',
    fields: [
        { key: 'method', label: 'Method', type: 'select', default: 'wdv', options: [{ value: 'wdv', label: 'Income tax (written-down value)' }, { value: 'slm', label: 'Straight line, for your books' }] },
        { key: 'asset', label: 'Asset', type: 'select', default: 'computer', options: Object.entries(ASSETS).map(([value, a]) => ({ value, label: a.label })) },
        { key: 'cost', label: 'Cost', prefix: '₹', default: 80000, min: 0 },
        { key: 'days', label: 'Days used in the first year', type: 'select', default: 'more', options: [{ value: 'more', label: '180 or more' }, { value: 'less', label: 'Under 180' }], showIf: (v) => v.s('method') === 'wdv' },
        { key: 'residual', label: 'Value at the end of its life', suffix: '%', default: 5, min: 0, max: 100, showIf: (v) => v.s('method') === 'slm' },
        { key: 'years', label: 'Years to show', default: 5, min: 1, max: 30 },
    ],
    compute: (v) => {
        const asset = ASSETS[v.s('asset')] ?? ASSETS.computer;
        const slm = v.s('method') === 'slm';
        const count = Math.min(30, Math.max(1, Math.round(v.n('years'))));
        const yearly = (v.n('cost') * (1 - v.n('residual') / 100)) / asset.life;
        let value = v.n('cost');
        const rows: { year: number; charge: number; value: number }[] = [];
        for (let year = 1; year <= count; year += 1) {
            const half = !slm && year === 1 && v.s('days') === 'less';
            const charge = slm ? (year <= asset.life ? yearly : 0) : (value * asset.rate * (half ? 0.5 : 1)) / 100;
            value -= charge;
            rows.push({ year, charge, value });
        }
        return {
            label: 'First-year depreciation',
            value: inr(rows[0].charge),
            rows: [
                { label: slm ? 'Useful life used' : 'Rate', value: slm ? years(asset.life) : `${asset.rate}%` },
                { label: `Total over ${years(count)}`, value: inr(v.n('cost') - value) },
                { label: 'Value left', value: inr(value), strong: true },
            ],
            table: { caption: 'Year by year', head: ['Year', 'Depreciation', 'Value left'], rows: pickYears(rows).map((r) => [String(r.year), inr(r.charge), inr(r.value)]) },
        };
    },
    formula: 'Written-down value: depreciation = value left × rate. Straight line: (cost − end value) ÷ useful life.',
    notes: ['The income tax method works on a whole block of similar assets, so buying or selling others in the block changes the figure.', 'Salaried people cannot claim depreciation. It is for business and professional income.'],
    faqs: [
        { question: 'Can a freelancer claim depreciation on a laptop?', answer: 'Yes, at 40% a year for the share used for work, if you report actual profit. Under presumptive taxation, expenses including depreciation are treated as already allowed.' },
        { question: 'Why do my books and my tax return differ?', answer: 'Companies often use straight-line or Companies Act lives in their accounts and the income tax rates in the return. The gap creates deferred tax.' },
    ],
};

const netWorth: ToolDef = {
    title: 'Net Worth Calculator: What You Own Minus What You Owe',
    description: 'Add up savings, investments, property and gold, subtract your loans, and see how many months you could live on ready cash.',
    intro: 'Net worth is everything you own minus everything you owe. One figure means little on its own. Work it out on the same date each year and look at the direction. The months of expenses you could cover in cash matters just as much.',
    fields: [
        { key: 'cash', label: 'Bank balance and FDs', prefix: '₹', default: 300000, min: 0 },
        { key: 'invest', label: 'Mutual funds and shares', prefix: '₹', default: 500000, min: 0 },
        { key: 'retirement', label: 'EPF, PPF and NPS', prefix: '₹', default: 400000, min: 0 },
        { key: 'property', label: 'Property, at a price you could sell for', prefix: '₹', default: 0, min: 0 },
        { key: 'gold', label: 'Gold, without making charges', prefix: '₹', default: 200000, min: 0 },
        { key: 'home', label: 'Home loan left', prefix: '₹', default: 0, min: 0 },
        { key: 'debt', label: 'Other loans and card dues', prefix: '₹', default: 150000, min: 0 },
        { key: 'spend', label: 'Monthly expenses', prefix: '₹', default: 40000, min: 0 },
    ],
    compute: (v) => {
        const own = ['cash', 'invest', 'retirement', 'property', 'gold'].reduce((s, k) => s + v.n(k), 0);
        const owe = v.n('home') + v.n('debt');
        return {
            label: 'Net worth',
            value: inr(own - owe),
            rows: [
                { label: 'You own', value: inr(own) },
                { label: 'You owe', value: inr(owe) },
                { label: 'Without your home and its loan', value: inr(own - owe - v.n('property') + v.n('home')) },
                { label: 'Debt as a share of what you own', value: own > 0 ? pct((owe / own) * 100, 0) : '–' },
                { label: 'Expenses covered by cash', value: v.n('spend') > 0 ? `${(v.n('cash') / v.n('spend')).toFixed(1)} months` : '–', strong: true },
            ],
        };
    },
    formula: 'Net worth = total assets − total loans',
    notes: ['Leave out your car and phone. They lose value, and you are unlikely to sell them to pay bills.', 'Your figures stay in this browser.'],
    faqs: [
        { question: 'Should I count the house I live in?', answer: 'Include it, but look at the figure without it too. You cannot spend it without moving.' },
        { question: 'What if my net worth is negative?', answer: 'That is common in the first years of a home or education loan. Clear the most expensive debt first, usually credit cards, and check that the number improves each year.' },
    ],
};

const npv: ToolDef = {
    title: 'NPV Calculator: Net Present Value and IRR of a Project',
    description: 'Enter the cost and yearly cash flows to get NPV, IRR and the payback period, so you can tell if a project earns its cost.',
    intro: 'NPV turns future cash into today’s money and subtracts what you spend now. Above zero, the project earns more than the return you asked for. Below zero, you would do better putting the money elsewhere at that rate.',
    fields: [
        { key: 'cost', label: 'Money spent at the start', prefix: '₹', default: 500000, min: 0 },
        { key: 'rate', label: 'Return you want a year', suffix: '%', default: 12, step: 0.5, hint: 'What the money could earn elsewhere at similar risk' },
        { key: 'flows', label: 'Cash received each year, one per line', type: 'lines', default: '120000\n150000\n180000\n180000\n150000' },
    ],
    compute: (v) => {
        const flows = v.s('flows').split('\n').map((line) => line.trim()).filter(Boolean).map((line) => Number(line.replace(/[,₹\s]/g, ''))).filter(Number.isFinite);
        const cost = v.n('cost');
        if (!flows.length) return { label: 'NPV', value: '–', warning: 'Enter at least one year of cash flow.' };
        const at = (r: number) => flows.reduce((s, f, i) => s + f / Math.pow(1 + r, i + 1), 0) - cost;
        const value = at(v.n('rate') / 100);
        const irr = solveRate(at, -0.99, 50);
        let running = -cost;
        let payback = '';
        flows.forEach((flow, i) => {
            if (!payback && running + flow >= 0 && flow > 0) payback = `${(i + Math.max(0, -running) / flow).toFixed(1)} years`;
            running += flow;
        });
        return {
            label: 'NPV',
            value: inr(value),
            sub: value >= 0 ? 'Earns more than the return you asked for' : 'Earns less than the return you asked for',
            rows: [
                { label: 'IRR', value: irr === null ? '–' : pct(irr * 100), strong: true },
                { label: 'Payback', value: payback || 'Not within these years' },
                { label: 'Total cash received', value: inr(flows.reduce((s, f) => s + f, 0)) },
            ],
        };
    },
    formula: 'NPV = Σ cash flow ÷ (1 + r)^year − starting cost. IRR is the rate where NPV is zero.',
    notes: ['Cash is assumed to arrive at the end of each year.', 'Excel’s NPV function treats the first value as one year away. Add the starting cost outside the function to match this.'],
    faqs: [
        { question: 'NPV or IRR: which should I trust?', answer: 'Use NPV to choose between projects, because it shows how much value each adds. IRR can favour a small project with a high rate over a larger one that earns more in rupees.' },
        { question: 'What discount rate should I use?', answer: 'For a small business, start with the rate your loan costs or what a similar-risk investment pays, then try a few points higher to see how fragile the answer is.' },
    ],
};

const futureValue: ToolDef = {
    title: 'Future Value Calculator: What a Cost or Saving Becomes',
    description: 'Find what an amount plus regular savings grows to, or what today’s price will be after years of inflation.',
    intro: 'Future value moves an amount forward in time at a steady rate. Use it for savings growth, or for costs: a degree that costs ₹10 lakh today would cost about ₹31.7 lakh in 15 years if fees rise 8% a year.',
    fields: [
        { key: 'amount', label: 'Amount today', prefix: '₹', default: 1000000, min: 0 },
        { key: 'monthly', label: 'Added every month', prefix: '₹', default: 0, min: 0 },
        { key: 'rate', label: 'Growth or inflation a year', suffix: '%', default: 8, step: 0.1 },
        { key: 'years', label: 'Years', default: 15, min: 0, max: 60 },
        { key: 'freq', label: 'Compounded', type: 'select', default: '1', options: [{ value: '1', label: 'Yearly' }, { value: '4', label: 'Quarterly' }, { value: '12', label: 'Monthly' }] },
    ],
    compute: (v) => {
        const t = Math.min(60, v.n('years'));
        const f = v.n('freq') || 1;
        const base = v.n('amount') * Math.pow(1 + v.n('rate') / 100 / f, f * t);
        const saved = sipValue(v.n('monthly'), v.n('rate'), t);
        const total = base + saved.value;
        const put = v.n('amount') + saved.invested;
        return {
            label: `Value in ${years(t)}`,
            value: inr(total),
            rows: [
                { label: 'From today’s amount', value: inr(base) },
                ...(v.n('monthly') > 0 ? [{ label: 'From monthly additions', value: inr(saved.value) }] : []),
                { label: 'You put in', value: inr(put) },
                { label: 'Growth', value: inr(total - put), strong: true },
            ],
        };
    },
    formula: 'Future value = amount × (1 + rate ÷ n)^(n × years)',
    notes: ['The rate is assumed to stay the same every year. Try one figure lower and one higher to see the range.'],
    faqs: [
        { question: 'What is the difference between future value and present value?', answer: 'Future value asks what today’s money becomes. Present value asks what a future amount is worth now. They are the same formula turned around.' },
        { question: 'What rate should I use for education costs?', answer: 'School and college fees have often risen faster than general inflation, so many people plan with 8% to 10% instead of 5% to 6%.' },
    ],
};

const presentValue: ToolDef = {
    title: 'Present Value Calculator: What Future Money Is Worth Today',
    description: 'Convert a future amount or a stream of yearly payments into today’s value, and see the monthly saving needed to reach it.',
    intro: 'Money later is worth less than money now, because you could have invested it. ₹1 crore in 20 years is worth about ₹31.2 lakh today at 6% inflation. This is how to judge an insurance maturity figure that looks huge on paper.',
    fields: [
        { key: 'amount', label: 'Amount in the future', prefix: '₹', default: 10000000, min: 0 },
        { key: 'yearly', label: 'Plus a payment every year', prefix: '₹', default: 0, min: 0 },
        { key: 'rate', label: 'Inflation or return a year', suffix: '%', default: 6, step: 0.1 },
        { key: 'years', label: 'Years from now', default: 20, min: 1, max: 60 },
        { key: 'save', label: 'Return on your savings', suffix: '%', default: 11, step: 0.5 },
    ],
    compute: (v) => {
        const t = Math.min(60, v.n('years'));
        const r = v.n('rate') / 100;
        const single = v.n('amount') / Math.pow(1 + r, t);
        const stream = r === 0 ? v.n('yearly') * t : (v.n('yearly') * (1 - Math.pow(1 + r, -t))) / r;
        const unit = sipValue(1, v.n('save'), t).value;
        return {
            label: 'Worth today',
            value: inr(single + stream),
            rows: [
                ...(v.n('yearly') > 0 ? [{ label: 'From the final amount', value: inr(single) }, { label: 'From the yearly payments', value: inr(stream) }] : []),
                { label: 'Share of the future figure', value: v.n('amount') > 0 ? pct((single / v.n('amount')) * 100, 1) : '–' },
                { label: 'Monthly saving to reach the future amount', value: unit > 0 ? inr(v.n('amount') / unit) : '–', strong: true },
            ],
        };
    },
    formula: 'Present value = future amount ÷ (1 + rate)^years',
    notes: ['Yearly payments are assumed to arrive at the end of each year.'],
    faqs: [
        { question: 'How do I check an insurance or endowment plan with this?', answer: 'Enter the maturity amount and the years. If the value today is less than the premiums you will pay, the plan does not keep up with inflation.' },
        { question: 'Should I use inflation or an expected return?', answer: 'Use inflation to find what the money will buy. Use the return you could earn elsewhere to decide between two offers.' },
    ],
};

export const miscTools: Record<string, ToolDef> = {
    brokerage, margin, depreciation, net_worth: netWorth, npv, future_value: futureValue, present_value: presentValue,
};
