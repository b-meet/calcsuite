import { ArticleAds } from '../../components/ArticleAds';
import { DataTable, Disclosure, KeyPoints, Sources, ToolLink } from '../../components/ArticleParts';

export const WillAiTakeMyJob = () => (
    <>
        <Disclosure>
            this article recommends Job Security Meter near the end. It is made by the same person who makes CalcSuite.
        </Disclosure>
        <KeyPoints items={[
            'The World Economic Forum’s employer survey expects 92 million jobs to go and 170 million to appear by 2030. More jobs overall, but not the same ones.',
            'AI replaces tasks before it replaces jobs. What matters is how much of your week is routine work on a screen.',
            'Six months of expenses in savings and one new skill you can show will help you in either case.',
        ]} />

        <h2 id="numbers">What the numbers say</h2>
        <p>
            The Future of Jobs Report 2025 asked large employers around the world what they expect by 2030. They
            expect 78 million more jobs in total. Looking only at AI and information processing, they expect 11 million
            jobs created and 9 million lost.
        </p>
        <p>
            This is a survey of employers’ plans. It is not a forecast for India, or for you. But it does show the
            direction: cashiers and administrative assistants are among the jobs expected to shrink fastest.
        </p>

        <h2 id="tasks">Look at tasks, not job titles</h2>
        <p>
            Two people with the same title can have very different risk. Write down what you did last week, hour by
            hour if you can, and sort it.
        </p>
        <DataTable
            caption="A rough way to sort your own week (our rule of thumb, not a study)"
            head={['Kind of work', 'Examples', 'Exposure']}
            rows={[
                ['Same steps every time, on a screen', 'Data entry, standard reports, first-level support, basic translation', 'High'],
                ['Drafts that someone checks', 'Code, designs, emails, summaries, test cases', 'Changing: fewer people, more output each'],
                ['Decisions you answer for', 'Approving a loan, signing accounts, choosing an architecture', 'Lower'],
                ['Work with people or in a physical place', 'Nursing, site work, sales meetings, teaching, repairs', 'Lower'],
            ]}
        />
        <p>
            If more than half of your week is in the first row, treat that as a reason to act this year. It does not mean
            you will lose your job.
        </p>

        <ArticleAds slot={1} />

        <h2 id="freshers">If you are a fresher</h2>
        <p>
            Entry-level work has the most routine in it, so it is where hiring changes first. What helps is proof that
            you can do the next level: a project somebody uses, an internship where you owned something, a write-up of
            a problem you solved. A certificate alone is easy for anyone to get.
        </p>

        <h2 id="this-year">What to do this year</h2>
        <ol>
            <li><strong>Learn the AI tool that affects your own work.</strong> Use it until you know where it fails. The person who can catch its mistakes is harder to replace.</li>
            <li><strong>Move towards the lower rows.</strong> Ask for work that involves clients, decisions or responsibility for a result.</li>
            <li><strong>Build a cushion.</strong> Aim for six months of expenses you can reach within a day or two.</li>
            <li><strong>Keep your resume current while you still have a job.</strong> Write results with numbers, not duties.</li>
            <li><strong>Know your notice period and dues.</strong> Leave encashment, gratuity and PF decide how long you can look for work.</li>
        </ol>
        <ToolLink to="/tools/retirement_salary/leave_encashment/" title="Leave encashment calculator">
            See what your unused leave is worth if you leave.
        </ToolLink>

        <h2 id="check-role">Check your own role</h2>
        <p>
            <a href="https://jobsecuritymeter.com" target="_blank" rel="noopener noreferrer">Job Security Meter</a> scores how exposed your exact role is to AI, shows what is
            driving the score, and lists the skills that would change it. It also shows what your resume is missing for a
            role you want. Use the score to decide where to look first, not as a prediction.
        </p>

        <Sources items={[
            { label: 'World Economic Forum: Future of Jobs Report 2025', url: 'https://www.weforum.org/publications/the-future-of-jobs-report-2025/' },
        ]} />
    </>
);
