import { computeInHand, formatInr, formatInrApprox } from '../utils/indiaSalary';
import { TAX_YEAR } from '../utils/indiaTax';
import type { HeroContent } from './pageHeroContent';

/** Everything an "X LPA in hand" page says is computed here, so the text can't drift from the calculator. */
function figures(lpa: number) {
    const ctc = lpa * 100000;
    return {
        ctc,
        capped: computeInHand({ ctc }),
        full: computeInHand({ ctc, pfMode: 'full' }),
    };
}

export function salaryScenario(lpa: number) {
    const { ctc, capped, full } = figures(lpa);
    const range = capped.inHand - full.inHand > 100
        ? ` (${formatInrApprox(full.inHand)} with PF on full basic)`
        : '';
    const tax = capped.incomeTax < 1
        ? 'No income tax under the new regime.'
        : `Income tax is about ${formatInrApprox(capped.incomeTax)} a month, new regime.`;

    return {
        name: `${lpa} LPA In-Hand Salary: ${formatInrApprox(capped.inHand)} per Month (${TAX_YEAR})`,
        description: `${lpa} LPA in hand is about ${formatInrApprox(capped.inHand)} a month${range}. ${tax} See the full breakdown.`,
        keywords: [`${lpa} lpa in hand`, `${lpa} lpa in hand salary per month`, `${lpa} lpa monthly salary`, `${lpa} lakh package in hand salary`, `ctc ${lpa} lakh in hand`],
        initialState: { ctc, bonus: 0, professionalTax: 200, viewMode: 'monthly' },
    };
}

export function salaryHero(scenarioId: string): HeroContent | null {
    const match = scenarioId.match(/^(\d+)-lpa-in-hand$/);
    if (!match) return null;
    const lpa = Number(match[1]);
    const { capped, full } = figures(lpa);
    const samePf = capped.inHand - full.inHand <= 100;

    return {
        utilityLine: '',
        chips: [],
        answer: samePf
            ? `A ${lpa} LPA package pays about ${formatInrApprox(capped.inHand)} a month in hand. That is ${formatInr(capped.ctc)} of monthly CTC, minus the employer's PF share, your own PF, professional tax and income tax.`
            : `A ${lpa} LPA package pays about ${formatInrApprox(capped.inHand)} a month in hand if your company caps PF at the ₹25,000 wage ceiling, or about ${formatInrApprox(full.inHand)} if it cuts PF on your full basic. Your payslip shows which one applies: look at the PF line.`,
        exampleTitle: `Where the money goes each month on ${lpa} LPA`,
        exampleNote: `New tax regime, tax year ${TAX_YEAR}. Assumes basic is 50% of CTC, no variable pay, and professional tax of ₹200.`,
        exampleRows: [
            { label: 'Monthly CTC', value: formatInr(capped.ctc) },
            { label: "Employer's PF (inside CTC, not paid to you)", value: `− ${formatInr(capped.employerPf)}` },
            { label: 'Gross salary on the payslip', value: formatInr(capped.gross) },
            { label: 'Your PF (12%, on wages up to ₹25,000)', value: `− ${formatInr(capped.employeePf)}` },
            { label: 'Income tax and professional tax', value: `− ${formatInr(capped.incomeTax + capped.professionalTax)}` },
            { label: 'In hand', value: formatInr(capped.inHand) },
        ],
    };
}

/** Rows for the comparison tables on the salary and LPA converter pages. */
export function lpaRow(lpa: number) {
    const { capped, full } = figures(lpa);
    return { lpa, monthlyCtc: capped.ctc, capped: capped.inHand, full: full.inHand, tax: capped.incomeTax };
}
