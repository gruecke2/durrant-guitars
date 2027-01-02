import navLinks from '../content/navLinks.json';
import { BUILDER, EMAIL, INSTAGRAM, SITE_NAME, TIKTOK } from '../data/site';

export type JsonLd = Record<string, unknown>;

/** What search results show before cutting off, roughly. */
const MAX_TITLE = 60;
const MAX_DESCRIPTION = 160;

const SCHEMA = 'https://schema.org';
const TITLE_SUFFIX = ` | ${SITE_NAME}`;
const dollars = (amount: number) => `$${amount.toLocaleString('en-US')}`;
const withArticle = (words: string) => `${/^[aeiou]/i.test(words) ? 'an' : 'a'} ${words}`;

// ── URLs and indexing ────────────────────────────────────

/**
 * The one address search engines should use for a page. `/about`, `/about/` and
 * `/about?x=1` all load, so they all need to point here. The trailing slash matches the sitemap.
 */
export function canonicalUrl(path: string, site: string | URL): string {
    let pathname = path.replace(/[?#].*$/, '').replace(/^\/*/, '/').replace(/\/{2,}/g, '/').replace(/\/index\.html$/, '/');
    const isFile = /\.[a-z0-9]+$/i.test(pathname);
    if (!isFile && !pathname.endsWith('/')) pathname += '/';
    return new URL(pathname, site).href;
}

/** Whether a page is hidden from the menu in Keystatic. Hidden pages stay out of search results too. */
export function isHiddenFromMenu(href: string, links: { href: string; isVisible: boolean }[] = navLinks.links) {
    return links.some((link) => link.href === href && !link.isVisible);
}

// ── Titles and descriptions ──────────────────────────────

export const pageTitle = (title: string) => `${title}${TITLE_SUFFIX}`;

/** Adds sentences in order, skipping any that would make the description too long. */
export function fitDescription(...sentences: string[]): string {
    return sentences.reduce((text, sentence) => {
        const next = `${text} ${sentence.trim()}`.trim();
        return next.length <= MAX_DESCRIPTION || !text ? next : text;
    }, '');
}

interface ModelInfo {
    name: string;
    style: string;
}

export const modelTitle = ({ name, style }: ModelInfo) => `${name}: ${style} Style Custom Guitar`;

export function modelDescription({ name, style }: ModelInfo, prices: number[]) {
    const priced = prices.filter((p) => p > 0);
    return fitDescription(
        `The ${name} is ${withArticle(style)} style electric guitar, handcrafted to order by ${BUILDER}.`,
        priced.length > 0 ? `Builds start at ${dollars(Math.min(...priced))}.` : '',
        'See photos and what each build tier includes.',
    );
}

/** Adds what the guitar is to its name, when there's room. "Jerry" alone says nothing in a search result. */
export function guitarTitle(name: string, model: string) {
    const longer = name.toLowerCase().includes(model.toLowerCase())
        ? `${name} Custom Guitar`
        : `${name}: Handcrafted ${model} Guitar`;
    return pageTitle(longer).length <= MAX_TITLE ? longer : name;
}

export function guitarDescription({ name, model, price, sold, description }: {
    name: string;
    model: string;
    price: number;
    sold: boolean;
    description: string;
}) {
    return fitDescription(
        sold
            ? `${name} is ${withArticle(model)} guitar handcrafted by ${BUILDER}, now sold.`
            : `${name} is ${withArticle(model)} guitar handcrafted by ${BUILDER}, for sale at ${dollars(price)}.`,
        sold ? 'See the photos and specs, or commission one like it.' : 'See the details, ask Tom about it, or commission one like it.',
        description,
    );
}

/** Alt text for one of several photos of the same thing. */
export function photoAlt(subject: string, index: number, total: number) {
    return total > 1 ? `${subject}, photo ${index + 1} of ${total}` : subject;
}

// ── Structured data (schema.org) ─────────────────────────

/** JSON for a <script> tag. Escapes `<` so text from Keystatic can't close the tag. */
export function serializeJsonLd(data: JsonLd): string {
    return JSON.stringify({ '@context': SCHEMA, ...data })
        .replace(/</g, '\\u003c')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

const organizationId = (site: string | URL) => `${canonicalUrl('/', site)}#organization`;

/** Short form, for pages that mention the business rather than describe it. */
const organizationRef = (site: string | URL) => ({
    '@type': 'Organization',
    '@id': organizationId(site),
    name: SITE_NAME,
    url: canonicalUrl('/', site),
});

/**
 * The business. An Organization and not a Store: Store is a kind of LocalBusiness,
 * which needs a street address. See SEO-RECOMMENDATIONS.md.
 */
export function organizationSchema({ site, logo }: { site: string | URL; logo: string }): JsonLd {
    return {
        ...organizationRef(site),
        logo,
        email: EMAIL,
        founder: { '@type': 'Person', name: BUILDER, url: canonicalUrl('/about', site) },
        sameAs: [INSTAGRAM, TIKTOK],
    };
}

/** Tells Google what to call the site in results. */
export function websiteSchema(site: string | URL): JsonLd {
    return {
        '@type': 'WebSite',
        name: SITE_NAME,
        url: canonicalUrl('/', site),
        publisher: { '@id': organizationId(site) },
    };
}

interface ProductInput {
    name: string;
    description: string;
    url: string;
    site: string | URL;
    /** Full URLs. Left out when there are no photos yet. */
    images: string[];
}

const product = ({ name, description, url, images }: ProductInput): JsonLd => ({
    '@type': 'Product',
    name,
    description,
    url,
    ...(images.length > 0 && { image: images }),
    brand: { '@type': 'Brand', name: SITE_NAME },
});

/** One specific guitar, for sale or sold. */
export function guitarSchema({ price, sold, ...input }: ProductInput & { price: number; sold: boolean }): JsonLd {
    return {
        ...product(input),
        offers: {
            '@type': 'Offer',
            url: input.url,
            price,
            priceCurrency: 'USD',
            availability: `${SCHEMA}/${sold ? 'SoldOut' : 'InStock'}`,
            seller: organizationRef(input.site),
        },
    };
}

/** A model built to order, priced by tier. Tiers without a price are ignored. */
export function modelSchema({ prices, ...input }: ProductInput & { prices: number[] }): JsonLd {
    const priced = prices.filter((p) => p > 0);
    return {
        ...product(input),
        ...(priced.length > 0 && {
            offers: {
                '@type': 'AggregateOffer',
                url: input.url,
                lowPrice: Math.min(...priced),
                highPrice: Math.max(...priced),
                offerCount: priced.length,
                priceCurrency: 'USD',
                seller: organizationRef(input.site),
            },
        }),
    };
}

/** Where a page sits in the site. Home is added for you. */
export function breadcrumbSchema(crumbs: { name: string; path: string }[], site: string | URL): JsonLd {
    return {
        '@type': 'BreadcrumbList',
        itemListElement: [{ name: 'Home', path: '/' }, ...crumbs].map(({ name, path }, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name,
            item: canonicalUrl(path, site),
        })),
    };
}

export function blogPostingSchema({ title, excerpt, date, url, site, image }: {
    title: string;
    excerpt: string;
    date: Date;
    url: string;
    site: string | URL;
    image?: string;
}): JsonLd {
    return {
        '@type': 'BlogPosting',
        headline: title,
        description: excerpt,
        datePublished: date.toISOString(),
        url,
        mainEntityOfPage: url,
        ...(image && { image: [image] }),
        author: { '@type': 'Person', name: BUILDER, url: canonicalUrl('/about', site) },
        publisher: organizationRef(site),
    };
}
