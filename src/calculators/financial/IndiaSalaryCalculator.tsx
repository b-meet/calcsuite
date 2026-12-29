import { useState } from 'react';
import { Briefcase, TrendingUp } from 'lucide-react';
import { useCalculatorHistory, type HistoryItem } from '../../hooks/useCalculatorHistory';
import { useShareableResult } from '../../hooks/useShareableResult';
import { CalculationHistory } from '../../components/CalculationHistory';
import { computeInHand, formatInr, type PfMode } from '../../utils/indiaSalary';
import { TAX_YEAR } from '../../utils/indiaTax';

interface SalaryScenarioData {
    ctc?: number;
    bonus?: number;
    professionalTax?: number;
    basicPercent?: number;
    pfMode?: PfMode;
    viewMode?: 'monthly' | 'yearly';
}

const PF_OPTIONS: { value: PfMode; label: string; hint: string }[] = [
    { value: 'ceiling', label: 'Capped', hint: '12% of basic, on wages up to ₹25,000 (at most ₹3,000 a month)' },
    { value: 'full', label: 'Full basic', hint: '12% of your whole basic pay, with no cap' },
    { value: 'none', label: 'No PF', hint: 'You are not an EPF member' },
];

const inputClass = 'block w-full px-4 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white';
const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1';

export default function IndiaSalaryCalculator({ scenarioData }: { scenarioData?: SalaryScenarioData }) {
    const [ctc, setCtc] = useState(String(scenarioData?.ctc ?? 1200000));
    const [bonus, setBonus] = useState(String(scenarioData?.bonus ?? 0));
    const [professionalTax, setProfessionalTax] = useState(String(scenarioData?.professionalTax ?? 200));
    const [basicPercent, setBasicPercent] = useState(String(scenarioData?.basicPercent ?? 50));
    const [pfMode, setPfMode] = useState<PfMode>(scenarioData?.pfMode ?? 'ceiling');
    const [viewMode, setViewMode] = useState<'monthly' | 'yearly'>(scenarioData?.viewMode ?? 'monthly');

    const { history, addHistory, clearHistory, removeHistoryItem } = useCalculatorHistory('india-salary');

    const inputs = {
        ctc: Number(ctc) || 0,
        bonus: Number(bonus) || 0,
        professionalTax: Number(professionalTax) || 0,
        basicPercent: Math.min(100, Math.max(0, Number(basicPercent) || 0)),
        pfMode,
    };
    const month = computeInHand(inputs);
    const times = viewMode === 'monthly' ? 1 : 12;
    const show = (value: number) => formatInr(value * times);
    const summary = `${formatInr(month.inHand)}/month`;

    useShareableResult(inputs.ctc > 0 ? { inputs, summary } : null);

    const handleHistorySelect = (item: HistoryItem) => {
        const saved = item.inputs as SalaryScenarioData;
        setCtc(String(saved.ctc ?? 0));
        setBonus(String(saved.bonus ?? 0));
        setProfessionalTax(String(saved.professionalTax ?? 200));
        setBasicPercent(String(saved.basicPercent ?? 50));
        setPfMode(saved.pfMode ?? 'ceiling');
    };

    const parts = [
        { label: 'In hand', value: month.inHand, color: 'bg-blue-500' },
        { label: 'Your PF', value: month.employeePf, color: 'bg-teal-400' },
        { label: "Employer's PF", value: month.employerPf, color: 'bg-teal-600' },
        { label: 'Tax', value: month.incomeTax + month.professionalTax, color: 'bg-rose-500' },
    ];
    const partsTotal = parts.reduce((sum, part) => sum + part.value, 0) || 1;

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-5">
                    <div>
                        <label htmlFor="ctc" className={labelClass}>Yearly CTC (₹)</label>
                        <input id="ctc" type="number" inputMode="numeric" min="0" value={ctc} onChange={(e) => setCtc(e.target.value)} className={inputClass} />
                        {inputs.ctc > 0 && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{(inputs.ctc / 100000).toLocaleString('en-IN', { maximumFractionDigits: 2 })} LPA</p>}
                    </div>
                    <div>
                        <label htmlFor="bonus" className={labelClass}>Yearly variable pay inside that CTC (₹)</label>
                        <input id="bonus" type="number" inputMode="numeric" min="0" value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputClass} />
                    </div>
                    <fieldset>
                        <legend className={labelClass}>How your company cuts PF</legend>
                        <div className="grid grid-cols-3 gap-2">
                            {PF_OPTIONS.map((option) => (
                                <button
                                    key={option.value}
                                    type="button"
                                    aria-pressed={pfMode === option.value}
                                    onClick={() => setPfMode(option.value)}
                                    className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition-colors ${pfMode === option.value
                                        ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                                        : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'}`}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{PF_OPTIONS.find((option) => option.value === pfMode)?.hint}</p>
                    </fieldset>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="basic-percent" className={labelClass}>Basic (% of CTC)</label>
                            <input id="basic-percent" type="number" inputMode="numeric" min="0" max="100" value={basicPercent} onChange={(e) => setBasicPercent(e.target.value)} className={inputClass} />
                        </div>
                        <div>
                            <label htmlFor="professional-tax" className={labelClass}>Professional tax (₹/mo)</label>
                            <input id="professional-tax" type="number" inputMode="numeric" min="0" value={professionalTax} onChange={(e) => setProfessionalTax(e.target.value)} className={inputClass} />
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => addHistory(inputs, `${formatInr(month.inHand)}/mo`, `CTC: ₹${(inputs.ctc / 100000).toFixed(1)}L`)}
                        className="w-full py-3 bg-slate-900 dark:bg-slate-700 text-white font-semibold rounded-xl hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2"
                    >
                        <TrendingUp size={18} />
                        Save to compare
                    </button>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-5">
                    <div className="flex justify-between items-center gap-3">
                        <h2 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2 m-0">
                            <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            Take-home
                        </h2>
                        <div className="bg-white dark:bg-slate-800 p-1 rounded-lg border border-slate-200 dark:border-slate-700 flex text-xs font-medium">
                            {(['monthly', 'yearly'] as const).map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    aria-pressed={viewMode === mode}
                                    onClick={() => setViewMode(mode)}
                                    className={`px-3 py-1.5 rounded-md capitalize ${viewMode === mode ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' : 'text-slate-500'}`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-blue-600 rounded-2xl p-5 text-white">
                        <p className="text-blue-100 text-sm font-medium mb-1">In hand, {viewMode}</p>
                        <p className="text-4xl font-bold tracking-tight m-0" aria-live="polite">{show(month.inHand)}</p>
                        {inputs.bonus > 0 && <p className="text-blue-100 text-xs mt-2">Variable pay is left out of this figure. The tax on it is included.</p>}
                    </div>

                    <div>
                        <div className="h-3 w-full rounded-full overflow-hidden flex gap-0.5" aria-hidden="true">
                            {parts.map((part) => (
                                <div key={part.label} style={{ width: `${(part.value / partsTotal) * 100}%` }} className={part.color} />
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 mt-2">
                            {parts.map((part) => (
                                <span key={part.label} className="flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full ${part.color}`} />
                                    {part.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    <dl className="text-sm divide-y divide-slate-200 dark:divide-slate-800">
                        <Row label="Basic pay" value={show(month.basic)} />
                        <Row label="HRA (40% of basic)" value={show(month.hra)} />
                        <Row label="Other allowances" value={show(month.specialAllowance)} />
                        <Row label="Gross salary" value={show(month.gross)} strong />
                        <Row label="Your PF" value={`− ${show(month.employeePf)}`} />
                        <Row label="Professional tax" value={`− ${show(month.professionalTax)}`} />
                        <Row label="Income tax (new regime)" value={`− ${show(month.incomeTax)}`} />
                        <Row label="In hand" value={show(month.inHand)} strong />
                    </dl>
                    <p className="text-xs text-slate-500 dark:text-slate-400 m-0">
                        Tax year {TAX_YEAR}. The employer's PF of {show(month.employerPf)} is part of your CTC but goes to your EPF account.
                    </p>
                </div>
            </div>

            <CalculationHistory history={history} onSelect={handleHistorySelect} onClear={clearHistory} onRemove={removeHistoryItem} />
        </div>
    );
}

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
    return (
        <div className={`flex justify-between gap-4 py-2 ${strong ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400'}`}>
            <dt>{label}</dt>
            <dd className="tabular-nums whitespace-nowrap">{value}</dd>
        </div>
    );
}
