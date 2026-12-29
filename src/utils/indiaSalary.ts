import { taxOnSalary } from './indiaTax';

/** Statutory EPF wage ceiling per month, raised from ₹15,000 on 17 September 2026 (S.O. 5109(E)). */
export const EPF_WAGE_CEILING = 25000;
export const EPF_RATE = 0.12;

export type PfMode = 'ceiling' | 'full' | 'none';

export interface SalaryInputs {
    /** Yearly cost to company, including variable pay. */
    ctc: number;
    /** Yearly variable pay that is part of the CTC but not of the monthly credit. */
    bonus?: number;
    /** Basic pay as a share of CTC, 0–100. */
    basicPercent?: number;
    pfMode?: PfMode;
    /** Per month. */
    professionalTax?: number;
}

export interface SalaryMonth {
    ctc: number;
    basic: number;
    hra: number;
    specialAllowance: number;
    gross: number;
    employerPf: number;
    employeePf: number;
    professionalTax: number;
    incomeTax: number;
    inHand: number;
}

/** Monthly take-home from CTC under the new tax regime. */
export function computeInHand({
    ctc,
    bonus = 0,
    basicPercent = 50,
    pfMode = 'ceiling',
    professionalTax = 200,
}: SalaryInputs): SalaryMonth {
    const monthlyCtc = Math.max(0, ctc) / 12;
    const monthlyBonus = Math.min(Math.max(0, bonus) / 12, monthlyCtc);
    const basic = monthlyCtc * (basicPercent / 100);

    const pfWage = pfMode === 'none' ? 0 : pfMode === 'ceiling' ? Math.min(basic, EPF_WAGE_CEILING) : basic;
    const pf = pfWage * EPF_RATE;

    // The employer's PF share sits inside CTC but never reaches the bank account.
    const gross = Math.max(0, monthlyCtc - monthlyBonus - pf);
    const hra = Math.min(basic * 0.4, Math.max(0, gross - basic));
    const specialAllowance = Math.max(0, gross - basic - hra);

    const incomeTax = taxOnSalary((gross + monthlyBonus) * 12).total / 12;
    const inHand = Math.max(0, gross - pf - professionalTax - incomeTax);

    return {
        ctc: monthlyCtc,
        basic,
        hra,
        specialAllowance,
        gross,
        employerPf: pf,
        employeePf: pf,
        professionalTax,
        incomeTax,
        inHand,
    };
}

export const formatInr = (value: number) => `₹${Math.round(value).toLocaleString('en-IN')}`;
/** Rounded to the nearest ₹100, for headlines where a rupee-exact figure would be false precision. */
export const formatInrApprox = (value: number) => `₹${(Math.round(value / 100) * 100).toLocaleString('en-IN')}`;
