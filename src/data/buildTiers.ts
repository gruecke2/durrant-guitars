import sharedTiers from '../content/build-tiers.json';

/** A tier as edited in Keystatic. */
export interface TierInput {
    name: string;
    price: number;
    /** Start the list with “Everything in <previous tier>, plus:” */
    includesPrevious?: boolean;
    /** One item per line */
    includes?: string;
}

/** A tier ready to display. */
export interface BuildTier {
    /** Used in links, e.g. /create-yours?tier=questionable */
    slug: string;
    headline: string;
    price: number;
    priceFormatted: string;
    bullets: string[];
}

function toDisplay(tiers: readonly TierInput[]): BuildTier[] {
    const used = new Set<string>();
    return tiers.map((tier, i) => {
        let slug = tier.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        if (!slug || used.has(slug)) slug = `tier-${i + 1}`;
        used.add(slug);

        const items = (tier.includes ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
        if (tier.includesPrevious && i > 0) items.unshift(`Everything in ${tiers[i - 1].name}, plus:`);

        return {
            slug,
            headline: `Tier ${i + 1} — ${tier.name}`,
            price: tier.price,
            priceFormatted: `$${tier.price.toLocaleString('en-US')}`,
            bullets: items,
        };
    });
}

/** Tiers for “Other / Fully Custom”, and for models without their own. */
export const SHARED_TIERS = toDisplay(sharedTiers.tiers);

/** A model's own tiers, or the shared ones if it has none. */
export function tiersFor(model: { data: { tiers: readonly TierInput[] } }): BuildTier[] {
    return model.data.tiers.length > 0 ? toDisplay(model.data.tiers) : SHARED_TIERS;
}
