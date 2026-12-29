/**
 * Every /tools/<category>/<slug>/ page. Kept apart from the definitions so the
 * footer and link lists don't pull the calculators' code into the main bundle.
 * generate-sitemap.js reads this file too.
 */
export const TOOL_CATEGORIES: Record<string, { label: string; tools: Record<string, string> }> = {
    investment: {
        label: 'Investing',
        tools: {
            lumpsum: 'Lumpsum Calculator',
            swp: 'SWP Calculator',
            mutual_fund_returns: 'Mutual Fund Returns Calculator',
            step_up_sip: 'Step-Up SIP Calculator',
            cagr: 'CAGR Calculator',
            xirr: 'XIRR Calculator',
            elss: 'ELSS Calculator',
            ltcg: 'Capital Gains Tax Calculator',
            stock_average: 'Stock Average Calculator',
        },
    },
    taxation: {
        label: 'Tax',
        tools: {
            tds: 'TDS Calculator',
            advance_tax: 'Advance Tax Calculator',
            tax_saving: 'Tax Saving Calculator',
        },
    },
    banking_loans: {
        label: 'Loans and savings',
        tools: {
            gold_loan: 'Gold Loan Calculator',
            car_loan_emi: 'Car Loan EMI Calculator',
            education_loan_emi: 'Education Loan EMI Calculator',
            sukanya_samriddhi: 'Sukanya Samriddhi Calculator',
            nsc: 'NSC Calculator',
            scss: 'SCSS Calculator',
            kvp: 'KVP Calculator',
        },
    },
    retirement_salary: {
        label: 'Salary and retirement',
        tools: {
            epf: 'EPF Calculator',
            nps: 'NPS Calculator',
            gratuity: 'Gratuity Calculator',
            apy: 'Atal Pension Yojana Calculator',
            salary_hike: 'Salary Hike Calculator',
            leave_encashment: 'Leave Encashment Calculator',
        },
    },
    misc: {
        label: 'Trading and business',
        tools: {
            brokerage: 'Brokerage Calculator',
            margin: 'Margin Calculator',
            depreciation: 'Depreciation Calculator',
            net_worth: 'Net Worth Calculator',
            npv: 'NPV Calculator',
            future_value: 'Future Value Calculator',
            present_value: 'Present Value Calculator',
        },
    },
};

/** Old /tools pages that duplicated a real calculator. Sent there with a 301. */
export const TOOL_REDIRECTS: Record<string, string> = {
    'investment/sip': 'sip',
    'taxation/income_tax': 'india-tax',
    'taxation/gst': 'india-gst',
    'taxation/hra': 'india-hra',
    'banking_loans/emi': 'india-emi',
    'banking_loans/home_loan_emi': 'india-emi',
    'banking_loans/fd': 'india-fd',
    'banking_loans/rd': 'india-rd',
    'banking_loans/ppf': 'india-ppf',
    'retirement_salary/retirement': 'retirement',
    'retirement_salary/salary': 'india-salary',
    'misc/simple_interest': 'simple-interest',
    'misc/compound_interest': 'compound-interest',
    'misc/inflation': 'inflation',
    'misc/discount': 'discount',
};

export const toolPath = (category: string, slug: string) => `/tools/${category}/${slug}/`;
