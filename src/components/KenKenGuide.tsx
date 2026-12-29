import { AdBanner } from './AdBanner';
import { ArticleAds } from './ArticleAds';

/** Rules and solving tips. Sits well below the grid and number pad, so the ads here can't be tapped by accident. */
export function KenKenGuide() {
    return (
        <div className="mt-16 space-y-6 text-slate-600 dark:text-slate-300">
            <section>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">How to play KenKen</h2>
                <ol className="list-decimal pl-5 space-y-2 text-sm leading-relaxed">
                    <li>Fill the grid so every row and every column has each number once. A 5×5 grid uses 1 to 5.</li>
                    <li>The heavy outlines are cages. The numbers in a cage must make the target in its corner, using the sign shown.</li>
                    <li>In a subtraction or division cage, the order doesn’t matter: 5 and 2 make “3−” either way round.</li>
                    <li>A number can repeat inside a cage, as long as the two are not in the same row or column.</li>
                </ol>
            </section>

            <ArticleAds />

            <section>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Where to start when you’re stuck</h2>
                <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed">
                    <li><strong>Single-cell cages first.</strong> They give the answer away, and each one removes a number from its row and column.</li>
                    <li><strong>Then cages with one possible pair.</strong> In a 5×5 grid, “20×” with two cells can only be 4 and 5, and “3+” can only be 1 and 2.</li>
                    <li><strong>Use pairs to rule things out.</strong> If two cells in a row must be 1 and 2, nothing else in that row can be 1 or 2, even before you know which is which.</li>
                    <li><strong>Add up a whole row.</strong> Every row of a 5×5 grid totals 15. If the cages inside it add up to 12, the last cell is 3.</li>
                </ul>
            </section>

            <section>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Common questions</h2>
                <dl className="space-y-4 text-sm leading-relaxed">
                    <div>
                        <dt className="font-semibold text-slate-900 dark:text-white">Is there a new puzzle every day?</dt>
                        <dd>Yes, at midnight India time, in 3×3, 5×5 and 8×8. Everyone gets the same grid on the same day, so you can compare times.</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-slate-900 dark:text-white">Why hasn’t my full grid ended the game?</dt>
                        <dd>Something in it breaks a rule. Look for red: either a number repeats in a row or column, or a cage doesn’t make its target. Every puzzle has exactly one answer.</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-slate-900 dark:text-white">How is it different from Sudoku?</dt>
                        <dd>Both forbid repeats in rows and columns. KenKen has no boxes and usually no starting numbers. The arithmetic in the cages gives you the clues instead.</dd>
                    </div>
                    <div>
                        <dt className="font-semibold text-slate-900 dark:text-white">Which size should I start with?</dt>
                        <dd>Try 3×3 to learn the rules. 5×5 is the daily standard, and 8×8 needs real elimination.</dd>
                    </div>
                </dl>
            </section>

            <AdBanner />
        </div>
    );
}
