import { useEffect, useRef, useState } from 'react';
import { Download, ImageDown, Upload } from 'lucide-react';
import { resizeImage, type ResizedImage } from '../../utils/resizeImage';
import { cn } from '../../utils/cn';

interface ResizerScenario {
    maxKb?: number;
    minKb?: number;
}

const PRESETS = [20, 50, 100, 200];
const inputClass = 'block w-full px-3.5 py-3 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white';
const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5';
const kb = (bytes: number) => `${(bytes / 1024).toFixed(1)} KB`;

export default function ImageResizer({ scenarioData }: { scenarioData?: ResizerScenario }) {
    const [maxKb, setMaxKb] = useState(String(scenarioData?.maxKb ?? 50));
    const [minKb, setMinKb] = useState(String(scenarioData?.minKb ?? ''));
    const [width, setWidth] = useState('');
    const [height, setHeight] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
    const [output, setOutput] = useState<{ result: ResizedImage; url: string } | null>(null);
    const [error, setError] = useState('');
    const [dragging, setDragging] = useState(false);
    const fileInput = useRef<HTMLInputElement>(null);

    const openFile = async (next: File | undefined) => {
        if (!next) return;
        setError('');
        setOutput(null);
        try {
            setBitmap(await createImageBitmap(next));
            setFile(next);
        } catch {
            setBitmap(null);
            setFile(null);
            setError('This file could not be opened as a picture. Use a JPG, PNG or WebP. On an iPhone, a HEIC photo may need to be saved as JPG first.');
        }
    };

    useEffect(() => {
        const limit = Number(maxKb);
        if (!bitmap || !(limit > 0)) return;
        let current = true;
        // Wait for typing to stop: each change re-encodes the picture several times.
        const timer = setTimeout(async () => {
            try {
                const result = await resizeImage(bitmap, {
                    maxKb: limit,
                    minKb: Number(minKb) || undefined,
                    width: Math.round(Number(width)) || undefined,
                    height: Math.round(Number(height)) || undefined,
                });
                if (!current) return;
                setError('');
                setOutput({ result, url: URL.createObjectURL(result.blob) });
            } catch (reason) {
                if (!current) return;
                setOutput(null);
                setError(reason instanceof Error ? reason.message : 'Something went wrong while resizing.');
            }
        }, 300);
        return () => {
            current = false;
            clearTimeout(timer);
        };
    }, [bitmap, maxKb, minKb, width, height]);

    useEffect(() => () => {
        if (output) URL.revokeObjectURL(output.url);
    }, [output]);

    return (
        <div className="grid md:grid-cols-2 gap-5 items-start">
            <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-5">
                <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setDragging(false); openFile(e.dataTransfer.files[0]); }}
                    className={cn('w-full rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors', dragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-300 dark:border-slate-700 hover:border-blue-500')}
                >
                    <Upload className="mx-auto mb-2 text-blue-600 dark:text-blue-400" size={26} />
                    <span className="block font-semibold text-slate-900 dark:text-white">{file ? 'Choose another picture' : 'Choose a photo or signature'}</span>
                    <span className="block mt-1 text-sm text-slate-500 dark:text-slate-400 break-all">{file ? `${file.name}, ${kb(file.size)}` : 'It stays on your device'}</span>
                </button>
                <input ref={fileInput} type="file" accept="image/*" className="hidden" aria-label="Picture" onChange={(e) => { openFile(e.target.files?.[0]); e.target.value = ''; }} />

                <div>
                    <label htmlFor="max-kb" className={labelClass}>Largest size allowed (KB)</label>
                    <input id="max-kb" type="number" inputMode="numeric" min="1" value={maxKb} onChange={(e) => setMaxKb(e.target.value)} className={inputClass} />
                    <div className="mt-2 flex flex-wrap gap-2">
                        {PRESETS.map((size) => (
                            <button key={size} type="button" aria-pressed={maxKb === String(size)} onClick={() => setMaxKb(String(size))} className={cn('rounded-full border px-3 py-1.5 text-sm', maxKb === String(size) ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300')}>
                                {size} KB
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <label htmlFor="min-kb" className={labelClass}>At least (KB)</label>
                        <input id="min-kb" type="number" inputMode="numeric" min="0" placeholder="Any" value={minKb} onChange={(e) => setMinKb(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="px-width" className={labelClass}>Width (px)</label>
                        <input id="px-width" type="number" inputMode="numeric" min="1" placeholder="Auto" value={width} onChange={(e) => setWidth(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                        <label htmlFor="px-height" className={labelClass}>Height (px)</label>
                        <input id="px-height" type="number" inputMode="numeric" min="1" placeholder="Auto" value={height} onChange={(e) => setHeight(e.target.value)} className={inputClass} />
                    </div>
                </div>
                {width && height && <p className="text-xs text-slate-500 dark:text-slate-400 m-0">With both set, the picture is stretched to fit. Fill in only one to keep its shape.</p>}
            </div>

            <div className="bg-slate-50 dark:bg-slate-900/50 p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800" aria-live="polite">
                {error ? (
                    <p className="m-0 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">{error}</p>
                ) : output ? (
                    <div className="space-y-4">
                        <div className="rounded-2xl bg-white p-3 flex justify-center">
                            <img src={output.url} alt="Your resized picture" className="max-h-64 w-auto object-contain" />
                        </div>
                        <div className="bg-blue-600 rounded-2xl p-5 text-white">
                            <p className="text-blue-100 text-sm font-medium m-0">New size</p>
                            <p className="text-3xl font-bold mt-1 mb-0">{kb(output.result.blob.size)}</p>
                            <p className="text-blue-100 text-sm mt-1 mb-0">{output.result.width} × {output.result.height} px, JPG{file ? `, was ${kb(file.size)}` : ''}</p>
                        </div>
                        {output.result.shrunk && <p className="text-xs text-slate-500 dark:text-slate-400 m-0">The width and height were reduced too, because compression alone would have made it blurry.</p>}
                        <a href={output.url} download={`${file?.name.replace(/\.[^.]+$/, '') || 'picture'}-${maxKb}kb.jpg`} className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-white px-4 py-3 font-semibold text-white dark:text-slate-900 no-underline">
                            <Download size={18} /> Download JPG
                        </a>
                    </div>
                ) : (
                    <div className="py-12 text-center text-slate-500 dark:text-slate-400">
                        <ImageDown className="mx-auto mb-3" size={32} />
                        <p className="m-0 text-sm">{bitmap ? 'Resizing…' : 'Your resized picture will show here.'}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
