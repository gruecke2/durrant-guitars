import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

/** A JPG small enough for link previews and search engines, which don't all read AVIF or WebP. */
export async function shareImage(image: ImageMetadata, site: URL | undefined) {
    const { src, attributes } = await getImage({ src: image, width: Math.min(image.width, 1200), format: 'jpg' });
    return { url: new URL(src, site).href, width: attributes.width, height: attributes.height };
}

export async function shareImageUrls(images: ImageMetadata[], site: URL | undefined) {
    const shared = await Promise.all(images.map((image) => shareImage(image, site)));
    return shared.map(({ url }) => url);
}
