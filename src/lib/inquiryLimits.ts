// Shared by the form (browser) and the API route, so both apply the same rules.
export const MAX_PHOTOS = 10;
/** Per photo, before the form shrinks it */
export const MAX_ORIGINAL_BYTES = 30_000_000;
/** All photos together. Vercel rejects requests over 4.5 MB, and the other fields need room. */
export const MAX_PHOTO_BYTES = 4_000_000;

export const PHOTO_PROBLEMS = {
    count: `Please attach ${MAX_PHOTOS} photos or fewer.`,
    type: 'Only photos can be attached: JPG, PNG, WebP, GIF, or HEIC.',
    original: 'Each photo has to be under 30 MB.',
    total: 'Those photos are too large to send. Try fewer or smaller ones.',
};

/**
 * What kind of photo a file really is, going by its first 12 bytes. File names and
 * the type a browser reports can be faked. SVGs are left out: they can hold scripts.
 */
export function photoType(bytes: Uint8Array): { extension: string; contentType: string } | undefined {
    const start = String.fromCharCode(...bytes.subarray(0, 12));
    if (start.startsWith('\xff\xd8\xff')) return { extension: 'jpg', contentType: 'image/jpeg' };
    if (start.startsWith('\x89PNG\r\n\x1a\n')) return { extension: 'png', contentType: 'image/png' };
    if (/^GIF8[79]a/.test(start)) return { extension: 'gif', contentType: 'image/gif' };
    if (/^RIFF.{4}WEBP$/s.test(start)) return { extension: 'webp', contentType: 'image/webp' };
    if (/^.{4}ftyp(heic|heix|mif1|msf1)$/s.test(start)) return { extension: 'heic', contentType: 'image/heic' };
    return undefined;
}
