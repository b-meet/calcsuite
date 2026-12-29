import { ArticleAds } from '../../components/ArticleAds';
import { DataTable, KeyPoints, Sources, ToolLink } from '../../components/ArticleParts';
import { taxOnSalary } from '../../utils/indiaTax';
import { formatInr } from '../../utils/indiaSalary';

/** Deductions, on top of the standard deduction, at which the old regime costs the same as the new one. */
function deductionsToBreakEven(salary: number): number {
    const target = taxOnSalary(salary, { regime: 'new' }).total;
    let low = 0;
    let high = salary;
    for (let step = 0; step < 50; step++) {
        const middle = (low + high) / 2;
        if (taxOnSalary(salary, { regime: 'old', deductions: middle }).total > target) low = middle;
        else high = middle;
    }
    return Math.ceil(high / 1000) * 1000;
}

const SALARIES = [1300000, 1500000, 1800000, 2000000, 2500000, 3000000];

export const TaxBeforeMarch2027 = () => (
    <>
        <KeyPoints items={[
            'First decide the regime. In the new one, PPF, ELSS, insurance and HRA do not reduce your tax at all.',
            'A salary up to ₹12.75 lakh has no tax in the new regime, so there is nothing to save.',
            'Two dates matter: 15 March 2027 for advance tax and 31 March 2027 for everything else.',
        ]} />

        <h2 id="dates">The dates</h2>
        <DataTable
            caption="January to March 2027"
            head={['When', 'What']}
            rows={[
                ['January to February', 'Most employers ask for investment proofs. Your payroll team sets the exact date.'],
                ['15 March 2027', 'Last advance tax instalment: 100% of the year’s tax, if you owe ₹10,000 or more after TDS.'],
                ['31 March 2027', 'Tax year 2026-27 ends. Last day for old-regime investments and for using this year’s capital gains exemption.'],
            ]}
        />

        <h2 id="regime">Is the old regime worth it?</h2>
        <p>
            This is how much you would need to claim, on top of the ₹50,000 standard deduction, before the old regime
            costs less. Count HRA exemption, home loan interest, 80C, 80D and NPS together.
        </p>
        <DataTable
            caption="Deductions needed for the old regime to win, tax year 2026-27, age below 60"
            head={['Salary', 'Tax in the new regime', 'Deductions needed']}
            rows={SALARIES.map((salary) => [formatInr(salary), formatInr(taxOnSalary(salary, { regime: 'new' }).total), `More than ${formatInr(deductionsToBreakEven(salary))}`])}
        />
        <p>
            The full 80C limit is ₹1.5 lakh. On its own it never gets you there. Most people who gain from the old regime
            pay high rent in a big city or have a home loan as well.
        </p>
        <ToolLink to="/calculator/india-tax/" title="Compare both regimes">
            Enter your salary and deductions and see which one costs you less.
        </ToolLink>

        <ArticleAds slot={1} />

        <h2 id="old">If the old regime wins for you</h2>
        <ul>
            <li><strong>80C, up to ₹1.5 lakh.</strong> Your own EPF share already counts, so check your payslip before you buy anything. Then PPF, ELSS, home loan principal, tuition fees.</li>
            <li><strong>80D.</strong> Health insurance premiums: up to ₹25,000 for your family, and more for parents, up to ₹50,000 if they are senior citizens.</li>
            <li><strong>NPS, an extra ₹50,000.</strong> Separate from the 80C limit, but locked until you retire.</li>
            <li><strong>HRA.</strong> Bengaluru, Hyderabad, Pune and Ahmedabad now get the 50% limit too.</li>
        </ul>
        <p>
            Do not buy an insurance policy in March just to fill 80C. You pay for it for years after the tax saving is
            forgotten.
        </p>

        <h2 id="new">If you are in the new regime</h2>
        <p>
            One useful deduction survives: your employer’s contribution to NPS, up to 14% of basic. It only works if the
            company pays it as part of your salary structure, so ask payroll before the next tax year starts.
        </p>

        <h2 id="gains">Both regimes: use the capital gains exemption</h2>
        <p>
            Long-term gains on shares and equity funds are exempt up to ₹1.25 lakh each year. The limit does not carry
            over. If you have held units for more than a year, you can sell enough to book a gain within the limit and
            buy again. Your purchase price resets higher, and future tax is lower. Allow a few days before 31 March, and
            remember exit loads and STT.
        </p>
        <ToolLink to="/tools/investment/ltcg/" title="Capital gains tax calculator">
            See how much gain fits within this year’s exemption.
        </ToolLink>

        <h2 id="advance">Who has to pay advance tax</h2>
        <p>
            Anyone who owes ₹10,000 or more after TDS. For salaried people, that usually means extra income: interest,
            rent, freelance work, trading or a large capital gain. If you miss it, interest is usually 1% a month.
        </p>
        <ToolLink to="/tools/taxation/advance_tax/" title="Advance tax calculator">
            Works out each instalment and what is due by 15 March.
        </ToolLink>

        <Sources items={[
            { label: 'Filingbase: advance tax guide for 2026-27', url: 'https://filingbase.in/advance-tax-guide/' },
            { label: 'Taxguru: eight cities that qualify for the 50% HRA limit', url: 'https://taxguru.in/income-tax/hra-exemption-8-cities-qualify-50-percent-exemption-practical-guide.html' },
            { label: 'Income Tax Department', url: 'https://www.incometax.gov.in/' },
        ]} />
    </>
);
