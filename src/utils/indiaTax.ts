/**
 * Indian income tax for tax year 2026-27 (the new name for FY 2026-27 under the
 * Income-tax Act, 2025). Slabs, rebate and standard deduction are unchanged from
 * FY 2025-26.
 *
 * Every page that shows a tax figure must go through this file, so a Budget
 * change is a one-file edit and two calculators can never disagree.
 */
export const TAX_YEAR = '2026-27';

export type Regime = 'new' | 'old';
export type AgeGroup = '<60' | '60-79' | '80+';

export const STANDARD_DEDUCTION: Record<Regime, number> = { new: 75000, old: 50000 };

/** [upper limit of the slab, rate] */
type Slab = [number, number];

export const NEW_REGIME_SLABS: Slab[] = [
    [400000, 0],
    [800000, 0.05],
    [1200000, 0.1],
    [1600000, 0.15],
    [2000000, 0.2],
    [2400000, 0.25],
    [Infinity, 0.3],
];

const OLD_EXEMPTION: Record<AgeGroup, number> = { '<60': 250000, '60-79': 300000, '80+': 500000 };

function oldRegimeSlabs(age: AgeGroup): Slab[] {
    const exempt = OLD_EXEMPTION[age];
    return [
        [exempt, 0],
        [500000, 0.05],
        [1000000, 0.2],
        [Infinity, 0.3],
    ];
}

function applySlabs(income: number, slabs: Slab[]): number {
    let tax = 0;
    let lower = 0;
    for (const [upper, rate] of slabs) {
        if (income <= lower) break;
        tax += (Math.min(income, upper) - lower) * rate;
        lower = Math.max(lower, upper);
    }
    return tax;
}

const SURCHARGE_STEPS: { above: number; new: number; old: number }[] = [
    { above: 5000000, new: 0.1, old: 0.1 },
    { above: 10000000, new: 0.15, old: 0.15 },
    { above: 20000000, new: 0.25, old: 0.25 },
    { above: 50000000, new: 0.25, old: 0.37 },
];

export interface TaxBreakdown {
    taxableIncome: number;
    slabTax: number;
    rebate: number;
    surcharge: number;
    cess: number;
    total: number;
}

interface TaxOptions {
    regime?: Regime;
    age?: AgeGroup;
    resident?: boolean;
}

/** Tax on income that is already net of deductions. */
export function taxOnTaxableIncome(taxable: number, options: TaxOptions = {}): TaxBreakdown {
    const { regime = 'new', age = '<60', resident = true } = options;
    const taxableIncome = Math.max(0, taxable);
    const slabs = regime === 'new' ? NEW_REGIME_SLABS : oldRegimeSlabs(age);
    const slabTax = applySlabs(taxableIncome, slabs);

    let afterRebate = slabTax;
    if (resident) {
        const limit = regime === 'new' ? 1200000 : 500000;
        if (taxableIncome <= limit) {
            afterRebate = 0;
        } else if (regime === 'new') {
            // Marginal relief: tax can't exceed the income above ₹12 lakh.
            afterRebate = Math.min(slabTax, taxableIncome - limit);
        }
    }

    // Surcharge, with marginal relief at the threshold that was just crossed.
    let withSurcharge = afterRebate;
    const crossed = SURCHARGE_STEPS.filter((step) => taxableIncome > step.above);
    if (crossed.length > 0) {
        const step = crossed[crossed.length - 1];
        const previousRate = crossed.length > 1 ? crossed[crossed.length - 2][regime] : 0;
        const taxAtThreshold = applySlabs(step.above, slabs) * (1 + previousRate);
        withSurcharge = Math.min(
            afterRebate * (1 + step[regime]),
            taxAtThreshold + (taxableIncome - step.above)
        );
    }

    const surcharge = withSurcharge - afterRebate;
    const cess = withSurcharge * 0.04;

    return {
        taxableIncome,
        slabTax,
        rebate: slabTax - afterRebate,
        surcharge,
        cess,
        total: Math.round(withSurcharge + cess),
    };
}

/** Tax on a gross salary, after the standard deduction and any other deductions passed in. */
export function taxOnSalary(gross: number, options: TaxOptions & { deductions?: number } = {}): TaxBreakdown {
    const regime = options.regime ?? 'new';
    const deductions = STANDARD_DEDUCTION[regime] + (options.deductions ?? 0);
    return taxOnTaxableIncome(gross - deductions, { ...options, regime });
}
