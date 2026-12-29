import { ArticleAds } from '../../components/ArticleAds';
import { DataTable, KeyPoints, Sources, ToolLink } from '../../components/ArticleParts';
import { EPF_WAGE_CEILING, formatInr } from '../../utils/indiaSalary';

const OLD_CEILING = 15000;
const pf = (wages: number, ceiling: number) => Math.min(wages, ceiling) * 0.12;

export const LabourCodesInHand = () => (
    <>
        <KeyPoints items={[
            'The PF wage limit went from ₹15,000 to ₹25,000 a month on 17 September 2026. Where a company pays PF at the legal minimum, the monthly deduction can go from ₹1,800 to ₹3,000.',
            'If the employer’s share is also part of your CTC, in-hand pay can fall by up to ₹2,400 a month. That money goes into your PF account.',
            'Under the labour codes, allowances above half of your pay count as wages. This raises gratuity for people with a low basic.',
        ]} />

        <h2 id="two-changes">Two separate changes</h2>
        <p>
            They are often mixed up. The four labour codes came into effect on 21 November 2025, with central rules
            notified on 8 May 2026. They change what counts as “wages”. The PF limit is a different notification, from
            September 2026, and it changes how much of those wages PF is charged on.
        </p>

        <h2 id="pf-limit">The ₹25,000 PF limit</h2>
        <p>
            PF is 12% of wages from you and 12% from your employer. By law it is only compulsory up to the wage limit.
            Many companies stop there. Others pay 12% of the full basic, and for them the new limit changes nothing.
        </p>
        <DataTable
            caption="Your own PF deduction each month, when the company stops at the legal limit"
            head={['Basic + DA', 'Before', 'Now', 'Less in hand']}
            rows={[15000, 18000, 20000, 25000, 40000].map((wages) => {
                const before = pf(wages, OLD_CEILING);
                const now = pf(wages, EPF_WAGE_CEILING);
                return [formatInr(wages), formatInr(before), formatInr(now), formatInr(now - before)];
            })}
        />
        <p>
            Look at your offer letter. If it lists “employer PF” inside your CTC, a higher employer share comes out of
            the same total, so the drop in hand is about twice the last column. If the employer’s share is on top of
            your CTC, only your own share changes.
        </p>
        <ToolLink to="/calculator/india-salary/" title="In-hand salary calculator">
            Switch between PF at the legal limit and PF on full basic to see both results for your CTC.
        </ToolLink>

        <ArticleAds slot={1} />

        <h2 id="fifty-percent">The 50% wage rule</h2>
        <p>
            Some salaries are split into a small basic and large allowances. The codes put a limit on that. If the
            excluded allowances add up to more than half of your pay, the extra counts as wages.
        </p>
        <p>
            Take someone paid ₹40,000 a month with a basic of ₹12,000. Wages were ₹12,000 before. Under the rule they
            are at least ₹20,000. PF at 12% goes from ₹1,440 to ₹2,400 a month.
        </p>

        <h2 id="gratuity">Gratuity goes up, and comes sooner for some</h2>
        <p>
            Gratuity is last wages × 15 ÷ 26 × years of service. On ₹1,00,000 a month with a basic of ₹30,000, five
            years used to give {formatInr(30000 * 15 / 26 * 5)}. With wages counted as ₹50,000 it is {formatInr(50000 * 15 / 26 * 5)}.
        </p>
        <p>
            Employees on a fixed-term contract can now get gratuity after one year instead of five. For permanent
            staff, five years is still the rule.
        </p>
        <ToolLink to="/tools/retirement_salary/gratuity/" title="Gratuity calculator">
            Applies the 50% rule to your own pay and shows the tax-exempt part.
        </ToolLink>

        <h2 id="good-or-bad">Is this bad for you?</h2>
        <p>
            Less in hand hurts if you live close to your salary. But the employer’s extra share is your money too, and
            EPF paid 8.25% for 2025-26. If you were already saving that amount elsewhere, you may not need to save less
            in total, only move it.
        </p>

        <h2 id="ask-hr">Three questions for HR</h2>
        <ol>
            <li>Do we pay PF on full basic or only up to the legal limit?</li>
            <li>Is the employer’s PF share inside my CTC or on top of it?</li>
            <li>Has my basic, or the wage used for gratuity, changed since the codes came in?</li>
        </ol>

        <Sources items={[
            { label: 'Chambers: EPF wage ceiling raised to ₹25,000', url: 'https://chambers.com/articles/epf-wage-ceiling-raised-to-25-000-september-2026-transition-employer-compliance' },
            { label: 'Razorpay Payroll: what employers need to know about the ₹25,000 ceiling', url: 'https://razorpay.com/payroll/epfo-wage-ceiling-is-now-%E2%82%B925000-what-employers-need-to-know/' },
            { label: 'EPFO', url: 'https://www.epfindia.gov.in/' },
            { label: 'Ministry of Labour & Employment', url: 'https://labour.gov.in/' },
        ]} />
    </>
);
