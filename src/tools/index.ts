import type { ToolDef } from './types';
import { bankingTools } from './definitions/banking';
import { investmentTools } from './definitions/investment';
import { miscTools } from './definitions/misc';
import { retirementSalaryTools } from './definitions/retirementSalary';
import { taxationTools } from './definitions/taxation';

export const TOOLS: Record<string, Record<string, ToolDef>> = {
    investment: investmentTools,
    taxation: taxationTools,
    banking_loans: bankingTools,
    retirement_salary: retirementSalaryTools,
    misc: miscTools,
};
