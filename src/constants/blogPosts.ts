import { 
    FileText,
    Percent,
    TrendingUp,
    Calendar,
    Clock,
    Home,
    Briefcase,
    Bot,
    Landmark,
    LineChart
} from 'lucide-react';

export const blogPosts = [
    {
        id: '8th-pay-commission-what-is-known',
        title: "8th Pay Commission: What Is Known and What Is Guesswork",
        excerpt: "No fitment factor or date has been announced. See when the report is due, and what each rumoured factor would really add after DA is merged.",
        date: "December 29, 2026",
        category: "Salary & Compensation",
        readTime: "5 min read",
        icon: Landmark,
        color: "text-indigo-500",
        bg: "bg-indigo-50 dark:bg-indigo-900/20",
        ctaText: "See the Real Change",
        toc: [
            { id: "known", title: "What is actually known" },
            { id: "guesswork", title: "What is guesswork" },
            { id: "real-raise", title: "Why a factor of 2 does not double your pay" },
            { id: "da-rises", title: "DA will move before then" },
            { id: "what-to-do", title: "What to do now" }
        ],
        faqs: [
            { question: "Has the 8th Pay Commission fitment factor been announced?", answer: "No. As of 29 December 2026 there is no announced fitment factor, pay matrix or implementation date." },
            { question: "When will the 8th Pay Commission report come?", answer: "It has 18 months from 3 November 2025, which points to around May 2027. The government then decides what to accept." },
            { question: "How much would pay rise with a fitment factor of 2?", answer: "About 23% in basic plus DA at today's 63% DA, because the first 1.63 only replaces what you already get." }
        ]
    },
    {
        id: 'labour-codes-pf-limit-in-hand-salary',
        title: "New Labour Codes and the ₹25,000 PF Limit: What Happens to Your In-Hand Salary",
        excerpt: "PF can now be charged on ₹25,000 of wages instead of ₹15,000. See how much less reaches your bank, where the money goes, and what to ask HR.",
        date: "December 29, 2026",
        category: "Salary & Compensation",
        readTime: "6 min read",
        icon: Briefcase,
        color: "text-teal-500",
        bg: "bg-teal-50 dark:bg-teal-900/20",
        ctaText: "Check Your In-Hand Pay",
        toc: [
            { id: "two-changes", title: "Two separate changes" },
            { id: "pf-limit", title: "The ₹25,000 PF limit" },
            { id: "fifty-percent", title: "The 50% wage rule" },
            { id: "gratuity", title: "Gratuity goes up" },
            { id: "good-or-bad", title: "Is this bad for you?" },
            { id: "ask-hr", title: "Three questions for HR" }
        ],
        faqs: [
            { question: "Will my in-hand salary fall because of the new PF limit?", answer: "Only if your company pays PF at the legal minimum and your basic plus DA is above ₹15,000. Your own deduction can rise by up to ₹1,200 a month, or ₹2,400 in all if the employer's share is inside your CTC." },
            { question: "Does the labour code say basic must be 50% of CTC?", answer: "Not exactly. It says excluded allowances above half of your pay are counted as wages when PF and gratuity are worked out." },
            { question: "Do fixed-term employees get gratuity after one year?", answer: "Yes, under the labour codes. Permanent employees still need five years." }
        ]
    },
    {
        id: 'tax-saving-before-31-march-2027',
        title: "Tax Dates and Tax-Saving Steps Before 31 March 2027",
        excerpt: "Which regime to pick, how much you must claim before the old one wins, and what has to be done by 15 March and 31 March 2027.",
        date: "December 29, 2026",
        category: "Tax Planning",
        readTime: "6 min read",
        icon: FileText,
        color: "text-emerald-500",
        bg: "bg-emerald-50 dark:bg-emerald-900/20",
        ctaText: "Compare Both Regimes",
        toc: [
            { id: "dates", title: "The dates" },
            { id: "regime", title: "Is the old regime worth it?" },
            { id: "old", title: "If the old regime wins for you" },
            { id: "new", title: "If you are in the new regime" },
            { id: "gains", title: "Use the capital gains exemption" },
            { id: "advance", title: "Who has to pay advance tax" }
        ],
        faqs: [
            { question: "What is the last date to save tax for 2026-27?", answer: "31 March 2027, when the tax year ends. Your employer will ask for proofs earlier, usually in January or February." },
            { question: "Does 80C work in the new tax regime?", answer: "No. PPF, ELSS, insurance premiums and HRA do not reduce tax in the new regime. The employer's NPS contribution still does." },
            { question: "When is the last advance tax instalment due?", answer: "15 March 2027, by when 100% of the year's advance tax must be paid." }
        ]
    },
    {
        id: 'will-ai-take-my-job',
        title: "Will AI Take My Job? What the Numbers Say and What to Do This Year",
        excerpt: "Employers expect 92 million jobs to go and 170 million to appear by 2030. A simple way to check your own week, and five steps that help either way.",
        date: "December 29, 2026",
        category: "Career",
        readTime: "6 min read",
        icon: Bot,
        color: "text-sky-500",
        bg: "bg-sky-50 dark:bg-sky-900/20",
        ctaText: "Check Your Role",
        toc: [
            { id: "numbers", title: "What the numbers say" },
            { id: "tasks", title: "Look at tasks, not job titles" },
            { id: "freshers", title: "If you are a fresher" },
            { id: "this-year", title: "What to do this year" },
            { id: "check-role", title: "Check your own role" }
        ],
        faqs: [
            { question: "Will AI replace more jobs than it creates?", answer: "Employers surveyed by the World Economic Forum expect the opposite: 170 million new jobs and 92 million lost by 2030, a net gain of 78 million. The new jobs need different skills." },
            { question: "Which jobs are most exposed to AI?", answer: "Those made up of routine screen work. Cashiers and administrative assistants are among the roles employers expect to shrink fastest." },
            { question: "How do I know if my own job is at risk?", answer: "List last week's tasks. If more than half were the same steps on a screen each time, start moving towards work with decisions, clients or responsibility." }
        ]
    },
    {
        id: 'why-fo-traders-lose-money-sebi-data',
        title: "Why 88% of F&O Traders Lose Money: SEBI's FY26 Numbers",
        excerpt: "82% were losing even before costs. What SEBI's data shows, how charges turn small wins into losses, and an hour-long check of your own trades.",
        date: "December 29, 2026",
        category: "Trading",
        readTime: "6 min read",
        icon: LineChart,
        color: "text-rose-500",
        bg: "bg-rose-50 dark:bg-rose-900/20",
        ctaText: "See Your Real Costs",
        toc: [
            { id: "data", title: "What SEBI found" },
            { id: "costs", title: "Costs turn small winners into losers" },
            { id: "habits", title: "The habits behind the rest" },
            { id: "check", title: "Check your own record in an hour" },
            { id: "journal", title: "Or let a journal do it" },
            { id: "tax", title: "Losses still need a tax return" }
        ],
        faqs: [
            { question: "What percentage of F&O traders lose money in India?", answer: "87.7% of individual traders lost money in FY26 after costs, compared with 90.9% in FY25." },
            { question: "How much does the average F&O trader lose?", answer: "About ₹1.17 lakh in FY26. Together individual traders lost ₹91,685 crore." },
            { question: "Do I have to report F&O losses in my tax return?", answer: "Yes. F&O is treated as business income. Filing on time also lets you carry the loss forward." }
        ]
    },
    {
        id: 'ppf-vs-fd-vs-rd-safe-investing-2026',
        title: "PPF vs FD vs RD: The 2026 Tax-Free Compounding Guide",
        excerpt: "Confused about where to park your safe money? Compare the latest 2026 interest rates, tax benefits, and lock-in periods to maximize your risk-free returns.",
        date: "August 22, 2026",
        category: "Investing",
        readTime: "7 min read",
        icon: TrendingUp,
        color: "text-emerald-500",
        bg: "bg-emerald-50 dark:bg-emerald-900/20",
        ctaText: "Compare Your Returns",
        toc: [
            { id: "the-safe-trio", title: "The Safe Trio: PPF, FD, and RD" },
            { id: "tax-implications", title: "Tax Implications under New 2026 Regime" },
            { id: "lock-in-and-liquidity", title: "Lock-in Periods & Liquidity" },
            { id: "which-one-to-choose", title: "Verdict: Which one to choose?" }
        ],
        faqs: [
            { question: "Is PPF still tax-free in the new tax regime 2026?", answer: "Yes, the maturity amount and interest earned in a Public Provident Fund (PPF) remain completely tax-free (EEE status) regardless of the tax regime you choose." },
            { question: "Can I break my 5-year tax-saving FD prematurely?", answer: "No, a 5-year tax-saving Fixed Deposit comes with a strict lock-in period of 5 years and cannot be withdrawn prematurely." }
        ]
    },
    {
        id: 'india-tax-saving-guide-2026',
        title: "The 2026 Tax Act: Maximizing Savings & Regime Selection",
        excerpt: "Are you paying too much tax by choosing the default? See the 2026 Slab updates and how to save ₹35,000+ by picking the right regime.",
        date: "March 10, 2026",
        updated: "December 29, 2026",
        category: "Tax Planning",
        readTime: "8 min read",
        icon: FileText,
        color: "text-emerald-500",
        bg: "bg-emerald-50 dark:bg-emerald-900/20",
        ctaText: "Check Your Tax Savings",
        toc: [
            { id: "regime-battle", title: "The Regime Battle: Old vs New" },
            { id: "homeowner-trap", title: "The Homeowner's Trap" },
            { id: "equity-harvesting", title: "Equity Tax Harvesting" },
            { id: "section-80d", title: "Hidden Section 80D Multiplier" }
        ],
        faqs: [
            { question: "Which tax regime is default in 2026?", answer: "The new tax regime is the default for tax year 2026-27, as it was the year before." },
            { question: "Is home loan interest deductible in the new regime?", answer: "No, Section 24(b) deductions for home loan interest are only available under the Old Tax Regime." }
        ]
    },
    {
        id: 'gst-compliance-small-business',
        title: "GST for Small Businesses: The 2026 Survival Guide",
        excerpt: "Is your ITC stuck? Learn the new automated validation rules and the 3-tier slab shift to avoid penalties and save cash flow.",
        date: "March 8, 2026",
        updated: "December 29, 2026",
        category: "GST",
        readTime: "6 min read",
        icon: Percent,
        color: "text-blue-500",
        bg: "bg-blue-50 dark:bg-blue-900/20",
        ctaText: "Fix Your GST Compliance",
        toc: [
            { id: "three-tier-shift", title: "The 3-Tier Shift" },
            { id: "composition-vs-regular", title: "Composition vs. Regular Scheme" },
            { id: "ecommerce-relaxation", title: "E-commerce Relaxation" }
        ],
        faqs: [
            { question: "What are the new GST slabs in 2026?", answer: "The main slabs are 5%, 18% and 40%. The 12% and 28% slabs ended on 22 September 2025." },
            { question: "Can I claim ITC without GSTR-2B?", answer: "No, automated validation is mandatory. You cannot claim credit if your supplier hasn't filed GSTR-2B." }
        ]
    },
    {
        id: 'sip-vs-lumpsum-2026-markets',
        title: "SIP vs Lumpsum: The 2026 Wealth Roadmap",
        excerpt: "Is ₹1 Crore enough? Discover the 'Step-Up' secret that doubles your wealth and why SIP is safer in volatile 2026 markets.",
        date: "March 5, 2026",
        category: "Investing",
        readTime: "10 min read",
        icon: TrendingUp,
        color: "text-rose-500",
        bg: "bg-rose-50 dark:bg-rose-900/20",
        ctaText: "Plan Your Wealth",
        toc: [
            { id: "step-up-secret", title: "The Step-Up Secret" },
            { id: "four-percent-rule", title: "The 4% Rule" },
            { id: "lumpsum-timing", title: "Lumpsum Timing Myth" }
        ],
        faqs: [
            { question: "What is a Step-Up SIP?", answer: "A Step-Up SIP involves automatically increasing your SIP amount by a fixed percentage (e.g., 10%) every year to compound wealth faster." },
            { question: "Is 1 Crore enough to retire in India 2026?", answer: "Given 6% inflation, ₹1 Crore will lose significant purchasing power over 20 years. Your target depends on the 4% rule relative to your expenses." }
        ]
    },
    {
        id: 'age-requirements-india-2026',
        title: "Age Requirements in India 2026: Official Rules for Exams, Aadhaar & Jobs",
        excerpt: "Are you eligible for UPSC, Bank exams, or school admission? Read the official 2026 rules for age calculation, Aadhaar cutoff dates, and legal eligibility guidelines.",
        date: "June 18, 2026",
        category: "Eligibility",
        readTime: "7 min read",
        icon: Calendar,
        color: "text-indigo-500",
        bg: "bg-indigo-50 dark:bg-indigo-900/20",
        ctaText: "Calculate Your Exact Age",
        toc: [
            { id: "upsc-govt-exams", title: "UPSC & Government Exam Cutoffs" },
            { id: "school-admission", title: "School Admission Age (NEP 2026 Rules)" },
            { id: "aadhaar-verification", title: "Aadhaar Card & Identity Documents" },
            { id: "calculating-chronological", title: "How Chronological Age is Calculated" }
        ],
        faqs: [
            { question: "What is the minimum age for Class 1 admission under NEP in 2026?", answer: "Under the National Education Policy (NEP) guidelines, the minimum age for Class 1 admission is 6 years as of the qualifying cutoff date." },
            { question: "What is the cutoff date for UPSC age limit calculations?", answer: "UPSC typically calculates the age limit as of August 1st of the exam year." }
        ]
    },
    {
        id: 'notice-period-calculation-guide',
        title: "Notice Period Calculation: Indian HR Rules, Calendar Days vs Working Days",
        excerpt: "Resigned and confused about your last working day? Read the complete guide on notice period calculation, standard HR policies, and buyout options.",
        date: "June 18, 2026",
        category: "Career",
        readTime: "6 min read",
        icon: Clock,
        color: "text-amber-500",
        bg: "bg-amber-50 dark:bg-amber-900/20",
        ctaText: "Calculate Notice Period Dates",
        toc: [
            { id: "calendar-vs-working", title: "Calendar Days vs. Working Days" },
            { id: "last-working-day", title: "How to Calculate Last Working Day" },
            { id: "notice-buyout", title: "Notice Buyout & Leaves Adjustment" },
            { id: "resignation-email", title: "Resignation Date & Official Notice" }
        ],
        faqs: [
            { question: "Do weekends count in 30-day notice periods in India?", answer: "Yes, most Indian private companies calculate notice periods using calendar days, which means Saturdays and Sundays are included." },
            { question: "Can I adjust my pending leaves against my notice period?", answer: "It depends on your company's HR policy. Some allow you to shorten your notice period using accumulated earned leaves, while others require encashment." }
        ]
    },
    {
        id: 'home-loan-emi-hacks-2026',
        title: "Home Loan EMI Hacks 2026: How to Prepay and Save Lakhs",
        excerpt: "Learn the secrets to reducing your Home Loan EMI. Discover how strategic prepayments can shave years off your loan tenure and save you lakhs in interest.",
        date: "August 22, 2026",
        category: "Real Estate & Debt Management",
        readTime: "8 min read",
        icon: Home,
        color: "text-purple-500",
        bg: "bg-purple-50 dark:bg-purple-900/20",
        ctaText: "Calculate EMI Savings",
        toc: [
            { id: "emi-basics", title: "Understanding EMI Components" },
            { id: "prepayment-benefits", title: "The Magic of Prepayments" },
            { id: "tenure-vs-emi", title: "Reduce Tenure vs Reduce EMI" },
            { id: "tax-benefits", title: "Home Loan Tax Benefits" }
        ],
        faqs: [
            { question: "Is it better to reduce EMI or tenure when making a prepayment?", answer: "Reducing the tenure saves significantly more interest in the long run compared to reducing the EMI amount." },
            { question: "Are there prepayment charges on home loans?", answer: "As per RBI guidelines, there are no prepayment or foreclosure charges on floating rate home loans for individual borrowers." }
        ]
    },
    {
        id: 'maximizing-take-home-pay-2026',
        title: "Maximizing Take-Home Pay: Understanding HRA, PF, and Allowances",
        excerpt: "Navigate appraisal season like a pro. Learn how to structure your salary components, maximize HRA exemptions, and optimize your flexible benefit plans (FBP) for higher in-hand pay.",
        date: "August 22, 2026",
        updated: "December 29, 2026",
        category: "Salary & Compensation",
        readTime: "9 min read",
        icon: Briefcase,
        color: "text-teal-500",
        bg: "bg-teal-50 dark:bg-teal-900/20",
        ctaText: "Calculate Take-Home Pay",
        toc: [
            { id: "salary-components", title: "Basic vs Allowances" },
            { id: "hra-calculation", title: "HRA Exemption Rules" },
            { id: "pf-and-gratuity", title: "Understanding PF and Gratuity" },
            { id: "flexible-benefits", title: "Flexible Benefit Plans (FBP)" }
        ],
        faqs: [
            { question: "How is HRA exemption calculated?", answer: "HRA exemption is the minimum of: 1) Actual HRA received, 2) 50% of basic in Delhi, Mumbai, Kolkata, Chennai, Bengaluru, Hyderabad, Pune and Ahmedabad (40% elsewhere), or 3) Rent paid minus 10% of Basic." },
            { question: "Is PF deduction mandatory?", answer: "EPF is compulsory on wages up to ₹25,000 a month. The limit was ₹15,000 until 17 September 2026. Many companies pay it on the full basic." }
        ]
    }
];
