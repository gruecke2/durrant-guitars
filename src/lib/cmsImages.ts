import { existsSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { resolve } from 'node:path';
import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

type ImageFn = SchemaContext['image'];

/** Formats Astro can optimize. Notably excludes HEIC (iPhone default). */
const SUPPORTED = /\.(jpe?g|png|webp|gif|avif|tiff|svg)$/i;

/**
 * Keystatic writes an entry's JSON before its photos, so in dev the photo may
 * land a moment after we read the entry. Give it a chance before giving up.
 */
async function fileExists(path: string) {
    for (let attempt = 0; attempt < 10; attempt++) {
        if (existsSync(path)) return true;
        await sleep(200);
    }
    return false;
}

/** Returns the path if it can be rendered, otherwise warns and returns undefined. */
async function usable(value: unknown, entryDir: string) {
    if (typeof value !== 'string' || value === '') return undefined;
    if (!SUPPORTED.test(value)) {
        console.warn(`[photos] Skipping "${value}": use a .jpg or .png instead.`);
        return undefined;
    }
    if (!(await fileExists(resolve(entryDir, value)))) {
        console.warn(`[photos] Skipping "${value}": file not found (referenced from ${entryDir}).`);
        return undefined;
    }
    return value;
}

/**
 * A photo list that never fails the build: empty slots, missing files and
 * unsupported formats are dropped. Pages show <PhotoPlaceholder /> when empty.
 * `entryDir` is the folder holding the entry file; photo paths are relative to it.
 */
export const cmsImages = (image: ImageFn, entryDir: string) =>
    z.preprocess(async (value) => {
        const list = Array.isArray(value) ? value : [];
        const checked = await Promise.all(list.map((v) => usable(v, entryDir)));
        return checked.filter((v) => v !== undefined);
    }, z.array(image()));

/** Single optional photo, with the same guarantees as `cmsImages`. */
export const cmsImage = (image: ImageFn, entryDir: string) =>
    z.preprocess((value) => usable(value, entryDir), image().optional());
