export const inr = (value: number) => {
    const rounded = Math.round(value);
    return `${rounded < 0 ? '−' : ''}₹${Math.abs(rounded).toLocaleString('en-IN')}`;
};
export const inr2 = (value: number) => `${value < 0 ? '−' : ''}₹${Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const pct = (value: number, digits = 2) => `${value < 0 ? '−' : ''}${Math.abs(value).toFixed(digits)}%`;
export const years = (count: number) => `${count} ${count === 1 ? 'year' : 'years'}`;

export function emi(principal: number, annualRate: number, months: number): number {
    if (months <= 0) return 0;
    const rate = annualRate / 1200;
    if (rate === 0) return principal / months;
    const growth = Math.pow(1 + rate, months);
    return (principal * rate * growth) / (growth - 1);
}

/** Value of a monthly investment made at the start of each month, optionally raised once a year. */
export function sipValue(monthly: number, annualRate: number, yearCount: number, stepUpPercent = 0) {
    const rate = annualRate / 1200;
    let value = 0;
    let invested = 0;
    let instalment = monthly;
    const byYear: { year: number; instalment: number; invested: number; value: number }[] = [];
    for (let year = 1; year <= Math.min(yearCount, 60); year += 1) {
        for (let month = 0; month < 12; month += 1) {
            value = (value + instalment) * (1 + rate);
            invested += instalment;
        }
        byYear.push({ year, instalment, invested, value });
        instalment *= 1 + stepUpPercent / 100;
    }
    return { value, invested, byYear };
}

/** Finds the rate where `f` crosses zero. Returns null if it never does. */
export function solveRate(f: (rate: number) => number, low = -0.9999, high = 100): number | null {
    let a = low;
    let b = high;
    let fa = f(a);
    const fb = f(b);
    if (!Number.isFinite(fa) || !Number.isFinite(fb) || fa * fb > 0) return null;
    for (let i = 0; i < 200; i += 1) {
        const mid = (a + b) / 2;
        const fm = f(mid);
        if (Math.abs(fm) < 1e-7) return mid;
        if (fa * fm < 0) {
            b = mid;
        } else {
            a = mid;
            fa = fm;
        }
    }
    return (a + b) / 2;
}

/** Rows for a yearly table, thinned so a 40-year plan still fits on a phone. */
export function pickYears<T extends { year: number }>(rows: T[]): T[] {
    if (rows.length <= 12) return rows;
    return rows.filter((row, index) => row.year % 5 === 0 || row.year === 1 || index === rows.length - 1);
}
