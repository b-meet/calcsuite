import { ArticleAds } from '../../components/ArticleAds';
import { DataTable, KeyPoints, Sources, ToolLink } from '../../components/ArticleParts';
import { formatInr } from '../../utils/indiaSalary';

const DA = 0.63;
const FACTORS = [1.63, 1.83, 1.92, 2, 2.28, 2.57, 2.86];

export const EighthPayCommission = () => (
    <>
        <KeyPoints items={[
            'No fitment factor, pay matrix or start date has been announced. The government repeated this in the Lok Sabha on 28 December 2026.',
            'The Commission has 18 months from 3 November 2025, so its report is due around May 2027.',
            'DA is 63% now. A fitment factor of 1.63 would only match the basic and DA you already get.',
        ]} />

        <h2 id="known">What is actually known</h2>
        <p>
            The 8th Pay Commission was set up with effect from 3 November 2025 and has 18 months to report. After the
            report, the government decides what to accept. Last time that gap was about seven months: the 7th
            Commission reported in November 2015 and the Cabinet approved it in June 2016.
        </p>
        <p>
            So a new pay structure in your bank account before the second half of 2027 looks unlikely. Whether arrears
            will be paid, and from which date, has not been decided either.
        </p>

        <h2 id="guesswork">What is guesswork</h2>
        <p>
            Every fitment factor you have seen, whether 1.83, 1.92, 2.28 or 2.86, is a demand or an estimate. So is every
            “new minimum pay” figure built on one. They are useful for planning only if you also know what they are
            worth after DA, which most headlines skip.
        </p>

        <ArticleAds slot={1} />

        <h2 id="real-raise">Why a factor of 2 does not double your pay</h2>
        <p>
            When a pay commission takes effect, the DA you already receive is merged into the new basic and DA starts
            again from zero. At {DA * 100}% DA, someone on a basic of ₹35,400 already gets {formatInr(35400 * (1 + DA))} in basic plus DA. A factor of 2
            gives a new basic of ₹70,800. That is a rise of about 23%, not 100%.
        </p>
        <DataTable
            caption="What each factor would mean at 63% DA (basic plus DA, before HRA and tax)"
            head={['Fitment factor', 'New basic on ₹18,000', 'New basic on ₹35,400', 'Real change']}
            rows={FACTORS.map((factor) => {
                const change = (factor / (1 + DA) - 1) * 100;
                return [factor.toFixed(2), formatInr(18000 * factor), formatInr(35400 * factor), change < 0.05 ? 'None' : `+${change.toFixed(1)}%`];
            })}
        />
        <p>
            The same thing happened last time. The 7th Commission’s factor was 2.57, but DA was already 125%, so the
            real rise in basic plus DA was about 14%.
        </p>
        <ToolLink to="/calculator/8th-pay-commission/" title="8th Pay Commission calculator">
            Put in your own basic, city and any factor to see the real change, including HRA.
        </ToolLink>

        <h2 id="da-rises">DA will move before then</h2>
        <p>
            DA is revised twice a year, from January and July. It went up to 63% from 1 July 2026. Every further rise
            pushes the break-even factor up: at 70% DA you would need 1.70 just to stand still.
        </p>

        <h2 id="what-to-do">What to do now</h2>
        <ul>
            <li>Do not take a loan against a raise nobody has announced.</li>
            <li>If a message quotes an exact new salary, ask which official order it comes from. There is none yet.</li>
            <li>Plan with a low factor. If the real one is higher, the surprise is a good one.</li>
        </ul>

        <Sources items={[
            { label: 'Finance Ministry order: DA at 63% from 1 July 2026 (copy at igecorner.com)', url: 'https://igecorner.com/7th-cpc-da-from-july-2026-da-enhanced-to-63-finmin-o-m/' },
            { label: 'Department of Expenditure, Ministry of Finance', url: 'https://doe.gov.in/' },
        ]} />
    </>
);
