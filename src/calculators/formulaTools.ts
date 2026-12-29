import { createElement, lazy } from 'react';

const load = () => Promise.all([
    import('../tools/definitions/featured'),
    import('../components/formula/FormulaCalculator'),
    import('../components/formula/ToolDetails'),
]);

/** The registry `component` for a tool defined in tools/definitions/featured.ts. */
export const formulaCalculator = (id: string) => lazy(async () => {
    const [{ FEATURED }, { FormulaCalculator }] = await load();
    return { default: ({ scenarioData }: { scenarioData?: Record<string, unknown> }) => createElement(FormulaCalculator, { def: FEATURED[id], scenarioData }) };
});

/** The registry `content` for the same tool: formula, notes, questions and sources. */
export const formulaContent = (id: string) => lazy(async () => {
    const [{ FEATURED }, , { ToolDetails }] = await load();
    return { default: () => createElement(ToolDetails, { def: FEATURED[id] }) };
});
