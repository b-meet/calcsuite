export interface ResizeOptions {
    maxKb: number;
    /** Some forms also reject files that are too small. */
    minKb?: number;
    width?: number;
    height?: number;
}

export interface ResizedImage {
    blob: Blob;
    width: number;
    height: number;
    /** True when the picture had to be made smaller in pixels, not only compressed. */
    shrunk: boolean;
}

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
    new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('This browser could not save the image.'))), 'image/jpeg', quality));

function draw(image: ImageBitmap, width: number, height: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    // JPEG has no transparency; without this a transparent signature turns black.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, width, height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, width, height);
    return canvas;
}

/** Highest JPEG quality that fits, or null when even the lowest one we accept is too big. */
async function fit(canvas: HTMLCanvasElement, maxBytes: number): Promise<Blob | null> {
    const top = await toJpeg(canvas, 0.95);
    if (top.size <= maxBytes) return top;
    let best = await toJpeg(canvas, 0.4);
    if (best.size > maxBytes) return null;
    let [low, high] = [0.4, 0.95];
    for (let i = 0; i < 6; i += 1) {
        const mid = (low + high) / 2;
        const blob = await toJpeg(canvas, mid);
        if (blob.size <= maxBytes) {
            best = blob;
            low = mid;
        } else {
            high = mid;
        }
    }
    return best;
}

/** Grows a JPEG to `minBytes` with comment blocks, which viewers skip. The picture is untouched. */
export async function padJpeg(blob: Blob, minBytes: number): Promise<Blob> {
    let missing = minBytes - blob.size;
    if (missing <= 0) return blob;
    const source = new Uint8Array(await blob.arrayBuffer());
    const parts: Uint8Array<ArrayBuffer>[] = [source.slice(0, 2)];
    while (missing > 0) {
        const payload = Math.max(0, Math.min(65533, missing - 4));
        const comment = new Uint8Array(4 + payload);
        comment.set([0xff, 0xfe, (payload + 2) >> 8, (payload + 2) & 0xff]);
        parts.push(comment);
        missing -= comment.length;
    }
    parts.push(source.slice(2));
    return new Blob(parts, { type: 'image/jpeg' });
}

export async function resizeImage(image: ImageBitmap, options: ResizeOptions): Promise<ResizedImage> {
    const maxBytes = Math.floor(options.maxKb * 1024);
    const ratio = image.width / image.height;
    let width = options.width || (options.height ? Math.round(options.height * ratio) : image.width);
    let height = options.height || Math.round(width / ratio);
    const fixedSize = Boolean(options.width || options.height);

    // Canvases above about 16 megapixels fail silently on iPhones.
    const tooBig = Math.sqrt((width * height) / 16_000_000);
    if (tooBig > 1) {
        width = Math.floor(width / tooBig);
        height = Math.floor(height / tooBig);
    }

    let shrunk = false;
    for (let attempt = 0; attempt < 24; attempt += 1) {
        const blob = await fit(draw(image, width, height), maxBytes);
        if (blob) {
            const padded = options.minKb && options.minKb < options.maxKb ? await padJpeg(blob, Math.ceil(options.minKb * 1024)) : blob;
            return { blob: padded, width, height, shrunk };
        }
        if (fixedSize) throw new Error(`A ${width} × ${height} picture won't fit in ${options.maxKb} KB. Use a smaller width and height, or leave them blank.`);
        width = Math.max(1, Math.round(width * 0.85));
        height = Math.max(1, Math.round(width / ratio));
        shrunk = true;
    }
    throw new Error(`We couldn't get this picture under ${options.maxKb} KB.`);
}
