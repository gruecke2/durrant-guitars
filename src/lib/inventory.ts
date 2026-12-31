import type { CollectionEntry } from 'astro:content';

type Guitar = CollectionEntry<'available'>;
type Model = CollectionEntry<'catalog'>;

const simplify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '');

/** The catalog model with this name, if there is one. Accepts "Con Artist", "con-artist", etc. */
export function findModel(name: string, catalog: Model[]) {
    const wanted = simplify(name);
    return catalog.find((m) => simplify(m.data.name) === wanted || simplify(m.data.slug) === wanted);
}

/** The catalog model a guitar is based on */
export function catalogModel(guitar: Guitar, catalog: Model[]) {
    return findModel(guitar.data.model, catalog);
}

export function modelName(guitar: Guitar, catalog: Model[]) {
    return catalogModel(guitar, catalog)?.data.name ?? guitar.data.model;
}

/**
 * Where "Buy Now" goes, or undefined if this guitar can't be bought online:
 * it's sold, has no Payment Link, or only has a Stripe test link.
 */
export function buyUrl(guitar: Guitar): string | undefined {
    const { status, stripePaymentLink } = guitar.data;
    if (status !== 'available' || !stripePaymentLink) return undefined;

    const url = new URL(stripePaymentLink);
    if (url.protocol !== 'https:' || url.pathname.startsWith('/test_')) {
        console.warn(`[stripe] "${guitar.data.name}" has a test or invalid Payment Link, so it shows Inquire instead of Buy Now.`);
        return undefined;
    }
    // Shows up on the payment in Stripe, so Tom can see which guitar it was for
    url.searchParams.set('client_reference_id', guitar.id.replace(/[^\w-]/g, '-'));
    return url.href;
}

export function inquireUrl(guitar: Guitar) {
    return `/contact?guitar=${encodeURIComponent(guitar.data.name)}`;
}
