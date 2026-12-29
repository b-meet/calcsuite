import { useId, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useShareableResult } from '../../hooks/useShareableResult';
import { defaultValues, readValues, type FormulaDef, type ToolField } from '../../tools/types';
import { cn } from '../../utils/cn';

interface FormulaCalculatorProps {
    def: FormulaDef;
    /** Starting values from a scenario page or a shared link. Unknown keys are ignored. */
    scenarioData?: Record<string, unknown>;
}

function startingValues(fields: ToolField[], scenarioData?: Record<string, unknown>): Record<string, string> {
    const values = defaultValues(fields);
    for (const { key, options } of fields) {
        const given = scenarioData?.[key];
        if (typeof given !== 'string' && typeof given !== 'number') continue;
        // A shared link can carry anything, so only accept choices the menu really has.
        if (options && !options.some((option) => option.value === String(given))) continue;
        values[key] = String(given);
    }
    return values;
}

export function FormulaCalculator({ def, scenarioData }: FormulaCalculatorProps) {
    const start = useMemo(() => startingValues(def.fields, scenarioData), [def, scenarioData]);
    const [raw, setRaw] = useState(start);
    const formId = useId();

    const values = readValues(def.fields, raw);
    const result = def.compute(values);
    const changed = def.fields.some((field) => raw[field.key] !== start[field.key]);

    useShareableResult(result.value === '–' ? null : { inputs: raw, summary: `${result.label}: ${result.value}` });

    return (
        <div className="space-y-5">
            <div className="grid md:grid-cols-2 gap-5 items-start">
                <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800">
                    <div className="space-y-4">
                        {def.fields.filter((field) => !field.showIf || field.showIf(values)).map((field) => (
                            <Field
                                key={field.key}
                                id={`${formId}-${field.key}`}
                                field={field}
                                value={raw[field.key]}
                                onChange={(value) => setRaw((current) => ({ ...current, [field.key]: value }))}
                            />
                        ))}
                    </div>
                    {changed && (
                        <button type="button" onClick={() => setRaw(start)} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400">
                            <RotateCcw size={14} /> Reset
                        </button>
                    )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/50 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                    <div className="bg-blue-600 rounded-2xl p-5 text-white" aria-live="polite">
                        <p className="text-blue-100 text-sm font-medium m-0">{result.label}</p>
                        <p className="text-3xl sm:text-4xl font-bold tracking-tight mt-1 mb-0 break-words">{result.value}</p>
                        {result.sub && <p className="text-blue-100 text-sm mt-1 mb-0">{result.sub}</p>}
                    </div>
                    {result.warning && (
                        <p className="m-0 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">{result.warning}</p>
                    )}
                    {result.rows && result.rows.length > 0 && (
                        <dl className="m-0 text-sm divide-y divide-slate-200 dark:divide-slate-800">
                            {result.rows.map((row) => (
                                <div key={row.label} className={cn('flex justify-between gap-4 py-2.5', row.strong ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-600 dark:text-slate-400')}>
                                    <dt>{row.label}</dt>
                                    <dd className="m-0 text-right tabular-nums">{row.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </div>

            {result.table && (
                <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
                    <table className="w-full text-sm">
                        <caption className="px-5 pt-4 pb-2 text-left font-semibold text-slate-900 dark:text-white">{result.table.caption}</caption>
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                                {result.table.head.map((cell, index) => (
                                    <th key={cell} scope="col" className={cn('px-5 py-2 font-medium', index === 0 ? 'text-left' : 'text-right')}>{cell}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                            {result.table.rows.map((row) => (
                                <tr key={row.join('|')}>
                                    {row.map((cell, index) => (
                                        <td key={index} className={cn('px-5 py-2.5 tabular-nums', index === 0 ? 'text-left' : 'text-right')}>{cell}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

const controlClass = 'block w-full min-w-0 bg-transparent px-3.5 py-3 text-base text-slate-900 dark:text-white outline-none';

function Field({ id, field, value, onChange }: { id: string; field: ToolField; value: string; onChange: (value: string) => void }) {
    const hintId = field.hint ? `${id}-hint` : undefined;
    const shared = { id, value, 'aria-describedby': hintId };

    return (
        <div>
            <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">{field.label}</label>
            <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus-within:ring-2 focus-within:ring-blue-500">
                {field.prefix && <span className="pl-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true">{field.prefix}</span>}
                {field.type === 'select' ? (
                    <select {...shared} onChange={(e) => onChange(e.target.value)} className={cn(controlClass, 'dark:bg-slate-800 rounded-xl')}>
                        {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                ) : field.type === 'lines' ? (
                    <textarea {...shared} rows={6} spellCheck={false} onChange={(e) => onChange(e.target.value)} className={cn(controlClass, 'font-mono text-sm leading-6')} />
                ) : (
                    <input {...shared} type="number" inputMode="decimal" min={field.min} max={field.max} step={field.step ?? 'any'} onChange={(e) => onChange(e.target.value)} className={controlClass} />
                )}
                {field.suffix && <span className="pr-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true">{field.suffix}</span>}
            </div>
            {field.hint && <p id={hintId} className="mt-1.5 mb-0 text-xs leading-5 text-slate-500 dark:text-slate-400">{field.hint}</p>}
        </div>
    );
}
