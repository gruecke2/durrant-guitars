import { MAX_ORIGINAL_BYTES, MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_PROBLEMS, photoType } from './inquiryLimits';

const PHOTOS = 'reference_images';
const TOM = 'durrantguitars@gmail.com';

class PhotoProblem extends Error {}

async function checkPhotos(files: File[]) {
    if (files.length > MAX_PHOTOS) throw new PhotoProblem(PHOTO_PROBLEMS.count);
    if (files.some((f) => f.size > MAX_ORIGINAL_BYTES)) throw new PhotoProblem(PHOTO_PROBLEMS.original);
    for (const file of files) {
        const start = new Uint8Array(await file.slice(0, 12).arrayBuffer());
        if (!photoType(start)) throw new PhotoProblem(PHOTO_PROBLEMS.type);
    }
}

async function shrink(file: File, maxSide: number, quality: number): Promise<File> {
    let bitmap: ImageBitmap;
    try {
        bitmap = await createImageBitmap(file);
    } catch {
        return file; // This browser can't open it (HEIC, often), so send it as it is
    }
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
    return blob && (blob.size < file.size || scale < 1) ? new File([blob], 'photo.jpg', { type: 'image/jpeg' }) : file;
}

/** Makes photos just small enough to send together. */
async function fitPhotos(files: File[]): Promise<File[]> {
    const fits = (list: File[]) => list.reduce((sum, f) => sum + f.size, 0) <= MAX_PHOTO_BYTES;
    if (fits(files)) return files;
    for (const [maxSide, quality] of [[2400, 0.85], [1800, 0.8], [1400, 0.75], [1000, 0.7]]) {
        const smaller: File[] = [];
        for (const file of files) smaller.push(await shrink(file, maxSide, quality)); // one at a time, to spare phones' memory
        if (fits(smaller)) return smaller;
    }
    throw new PhotoProblem(PHOTO_PROBLEMS.total);
}

/** Sends a form to /api/inquiry without leaving the page. */
export function setUpInquiryForm(form: HTMLFormElement) {
    const result = form.querySelector<HTMLElement>('[role="status"]')!;
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;

    const show = (text: string, color: string) => {
        result.textContent = text;
        result.className = `text-center mt-4 text-sm ${color}`;
    };

    // Say so as soon as unusable files are picked, and clear them
    const picker = form.querySelector<HTMLInputElement>(`input[name="${PHOTOS}"]`);
    picker?.addEventListener('change', async () => {
        show('', '');
        try {
            await checkPhotos([...(picker.files ?? [])]);
        } catch (error) {
            picker.value = '';
            show(error instanceof PhotoProblem ? error.message : 'Those files couldn’t be read. Please try again.', 'text-red-400');
        }
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        submit.disabled = true;
        show('Sending...', 'text-gray-400');
        try {
            const data = new FormData(form);
            const photos = data.getAll(PHOTOS).filter((f): f is File => f instanceof File && f.size > 0);
            await checkPhotos(photos);
            data.delete(PHOTOS);
            for (const photo of await fitPhotos(photos)) data.append(PHOTOS, photo);

            const response = await fetch(form.action, {
                method: 'POST',
                body: data,
                headers: { Accept: 'application/json' },
            });
            // Vercel's own error pages aren't JSON
            const reply = await response.json().catch(() => null);
            if (response.ok && reply?.success) {
                form.reset();
                show(reply.message, 'text-green-400');
            } else if (response.status === 400 && reply?.message) {
                show(reply.message, 'text-red-400');
            } else {
                throw new Error(`Inquiry failed with status ${response.status}`);
            }
        } catch (error) {
            if (error instanceof PhotoProblem) {
                show(error.message, 'text-red-400');
            } else {
                console.error(error);
                show(`Your message wasn’t sent. Please try again, or email Tom at ${TOM}.`, 'text-red-400');
            }
        } finally {
            submit.disabled = false;
        }
    });
}
