import StructuredData from '../../components/StructuredData';

const FAQS = [
    { question: 'Is my photo uploaded anywhere?', answer: 'No. The resizing happens inside your browser. The picture never leaves your phone or computer, and closing the tab removes it.' },
    { question: 'How do I resize a signature to 20 KB?', answer: 'Sign on white paper with a dark pen, photograph it in good light and crop close to the signature. Open it here, set the limit to 20 KB and download. If the form gives a width and height, enter those too.' },
    { question: 'The form says 20 KB to 50 KB. What do I enter?', answer: 'Put 50 as the largest size and 20 in "At least". If the picture comes out under 20 KB, harmless filler is added to the file so the form accepts it. The picture itself does not change.' },
    { question: 'Why is my photo rejected even though the size is right?', answer: 'Check three things: the file type (most forms want JPG), the width and height in pixels, and the file name. Some sites refuse names with spaces or symbols.' },
    { question: 'How do I convert centimetres to pixels?', answer: 'Multiply centimetres by the DPI and divide by 2.54. A 3.5 × 4.5 cm photo at 200 DPI is about 276 × 354 pixels, and at 300 DPI about 413 × 531.' },
];

export default function ImageResizerContent() {
    return (
        <div className="not-prose space-y-10 text-slate-600 dark:text-slate-300">
            <StructuredData type="FAQPage" data={FAQS} />
            <section>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">How it reaches the exact limit</h2>
                <p className="leading-7">It first lowers the JPG quality a little at a time and keeps the best version that fits. If the picture would turn blurry, it reduces the width and height instead, which looks better at the size a form displays. If you set the pixels yourself, it never changes them.</p>
            </section>
            <section>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3">Before you upload it to a form</h2>
                <ul className="list-disc pl-5 space-y-2 leading-7">
                    <li>Read the size limits in this year’s notification. They change between exams, and old blog posts are often wrong.</li>
                    <li>Crop first, then resize. Empty space around your face or signature uses up kilobytes.</li>
                    <li>Open the downloaded file and zoom in. If you can’t read your own signature, start from a sharper photo.</li>
                </ul>
            </section>
            <section>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-4">Common questions</h2>
                <div className="space-y-5">
                    {FAQS.map((faq) => (
                        <div key={faq.question}>
                            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">{faq.question}</h3>
                            <p className="leading-7">{faq.answer}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
