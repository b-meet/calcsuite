import { ArticleAds } from '../../components/ArticleAds';
import { DataTable, Disclosure, KeyPoints, Sources, ToolLink } from '../../components/ArticleParts';

export const FoTradersSebiData = () => (
    <>
        <Disclosure>
            this article recommends Tradar, a trading journal, near the end. It is made by the same person who makes
            CalcSuite. Nothing here is investment advice.
        </Disclosure>
        <KeyPoints items={[
            'In FY26, 87.7% of individual traders in equity futures and options lost money. The year before it was 90.9%.',
            'Even before costs, 82.1% were losing. Charges matter, but they are not the main reason.',
            'Together they lost ₹91,685 crore net, about ₹1.17 lakh each on average.',
        ]} />

        <h2 id="data">What SEBI found</h2>
        <DataTable
            caption="Individual traders in equity F&O, FY26"
            head={['Measure', 'Figure']}
            rows={[
                ['Traders who lost money, after costs', '87.7%'],
                ['Traders who lost money, before costs', '82.1%'],
                ['Total net loss', '₹91,685 crore'],
                ['Average result per trader', 'About ₹1.17 lakh lost'],
                ['Trading costs paid', 'About ₹25,000 crore'],
                ['Share of losses from options', 'About 92%'],
                ['Active traders', '87.5 lakh, down from 106.2 lakh'],
            ]}
        />
        <p>
            Two things stand out. Around 19 lakh people stopped trading in a year. And for those who stayed, the odds
            hardly moved.
        </p>

        <h2 id="costs">Costs turn small winners into losers</h2>
        <p>
            The gap between 82.1% and 87.7% is about one trader in eighteen. These people were right about the market
            and still ended the year with a loss, because brokerage, STT, exchange fees and GST took more than they
            made. The more often you trade, the bigger that gap gets.
        </p>
        <ToolLink to="/tools/misc/brokerage/" title="Brokerage and charges calculator">
            Put in one of your usual trades and see how far the price must move before you make anything.
        </ToolLink>

        <ArticleAds slot={1} />

        <h2 id="habits">The habits behind the rest</h2>
        <p>
            SEBI’s figures say how many lose, not why. These are the patterns traders themselves describe most often.
            Check them against your own trades.
        </p>
        <ul>
            <li><strong>Revenge trades.</strong> A new position within minutes of a loss, usually bigger than the last one.</li>
            <li><strong>Moving the stop.</strong> The loss you planned for becomes one you did not.</li>
            <li><strong>Cutting winners early.</strong> Small profits, full-size losses.</li>
            <li><strong>Buying cheap far options near expiry.</strong> Most of these expire worthless.</li>
            <li><strong>Trading out of boredom.</strong> No setup, just an open screen.</li>
        </ul>

        <h2 id="check">Check your own record in an hour</h2>
        <ol>
            <li>Download your last three months of trades from your broker.</li>
            <li>Add up all charges. Compare the total with your gross profit or loss.</li>
            <li>Mark every trade that you opened within 15 minutes of closing a loser. Add up only those.</li>
            <li>Compare your average win with your average loss.</li>
            <li>Remove your single best day. Are you still ahead?</li>
        </ol>
        <p>
            If step 3 is a large negative number, you have found something you can fix without a new strategy.
        </p>

        <h2 id="journal">Or let a journal do it</h2>
        <p>
            A spreadsheet is enough to start. <a href="https://tradar.in" target="_blank" rel="noopener noreferrer">Tradar</a> does the same check on your own trades: it
            watches how you trade, not only what you made, and points out the habits that cost you money. It does not
            give tips or tell you what to buy.
        </p>
        <p>
            No journal can promise a profit. If your record shows steady losses before costs, the cheapest answer is to
            trade smaller, or to stop.
        </p>

        <h2 id="tax">Losses still need a tax return</h2>
        <p>
            F&O results count as business income, whether you made or lost money. If you file on time, you can carry the
            loss forward and set it off against later business profits. If you file late, you usually lose that right.
        </p>

        <Sources items={[
            { label: 'Finnovate: summary of SEBI’s FY26 study of individual derivatives traders', url: 'https://www.finnovate.in/learn/blog/sebi-fno-trader-losses-fy26-individual-derivatives' },
            { label: 'SEBI', url: 'https://www.sebi.gov.in/' },
        ]} />
    </>
);
