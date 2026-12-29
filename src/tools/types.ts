export interface ToolField {
    key: string;
    label: string;
    /** `lines` is a multi-line text box, for lists such as cash flows. */
    type?: 'number' | 'select' | 'lines';
    default: number | string;
    prefix?: string;
    suffix?: string;
    hint?: string;
    min?: number;
    max?: number;
    step?: number;
    options?: { value: string; label: string }[];
    showIf?: (values: ToolValues) => boolean;
}

/** Typed access to the form's raw text. A blank or half-typed number reads as 0. */
export interface ToolValues {
    n: (key: string) => number;
    s: (key: string) => string;
}

export interface ToolResult {
    label: string;
    value: string;
    sub?: string;
    rows?: { label: string; value: string; strong?: boolean }[];
    table?: { caption: string; head: string[]; rows: string[][] };
    /** Shown above the result when the inputs hit a rule the reader should know about. */
    warning?: string;
}

export interface ToolFaq {
    question: string;
    answer: string;
}

export interface ToolSource {
    label: string;
    url: string;
}

export interface FormulaDef {
    fields: ToolField[];
    compute: (values: ToolValues) => ToolResult;
}

/** A calculator plus the text that explains it. */
export interface ExplainedFormula extends FormulaDef {
    formula: string;
    notes: string[];
    faqs: ToolFaq[];
    sources?: ToolSource[];
}

/** A page under /tools/. */
export interface ToolDef extends ExplainedFormula {
    /** Also the page's H1 and <title>. */
    title: string;
    description: string;
    /** The answer in one paragraph, for someone who only reads the top of the page. */
    intro: string;
}

export function readValues(fields: ToolField[], raw: Record<string, string>): ToolValues {
    const text = (key: string) => raw[key] ?? String(fields.find((field) => field.key === key)?.default ?? '');
    return {
        s: text,
        n: (key) => {
            const value = Number(text(key));
            return Number.isFinite(value) ? value : 0;
        },
    };
}

export function defaultValues(fields: ToolField[]): Record<string, string> {
    return Object.fromEntries(fields.map((field) => [field.key, String(field.default)]));
}
