import { describe, expect, test } from 'bun:test';
import { tiersFor } from '../src/data/buildTiers';
import {
    blogPostingSchema, breadcrumbSchema, canonicalUrl, fitDescription, guitarDescription, guitarSchema, guitarTitle,
    isHiddenFromMenu, modelDescription, modelSchema, modelTitle, organizationSchema, pageTitle, photoAlt, serializeJsonLd,
} from '../src/lib/seo';

const SITE = 'https://www.durrantguitars.com';
const product = { name: 'Jerry', description: 'A guitar.', url: `${SITE}/available/jerry/`, site: SITE, images: [] };

describe('canonicalUrl', () => {
    test.each([
        ['/', '/'],
        ['', '/'],
        ['/about', '/about/'],
        ['/about/', '/about/'],
        ['/create-yours?model=grifter&tier=questionable', '/create-yours/'],
        ['/about#bio', '/about/'],
        ['/index.html', '/'],
        ['/about/index.html', '/about/'],
        ['//evil.example/about', '/evil.example/about/'],
        ['/robots.txt', '/robots.txt'],
    ])('%p becomes %p', (path, expected) => {
        expect(canonicalUrl(path, SITE)).toBe(SITE + expected);
    });
});

test('only pages switched off in the menu count as hidden', () => {
    const links = [{ href: '/blog', isVisible: false }, { href: '/about', isVisible: true }];
    expect(isHiddenFromMenu('/blog', links)).toBe(true);
    expect(isHiddenFromMenu('/about', links)).toBe(false);
    expect(isHiddenFromMenu('/contact', links)).toBe(false);
});

describe('titles and descriptions', () => {
    test('a short name gets its model, and a name that has it already does not repeat it', () => {
        expect(guitarTitle('Jerry', 'Grifter')).toBe('Jerry: Handcrafted Grifter Guitar');
        expect(guitarTitle('Con Artist #045 — Rose Top', 'Con Artist')).toBe('Con Artist #045 — Rose Top Custom Guitar');
    });

    test('a long guitar name is left alone', () => {
        const name = 'Racketeer - Black Beauty with Gold Hardware';
        expect(guitarTitle(name, 'Racketeer')).toBe(name);
    });

    test('fitDescription skips sentences that would run past 160 characters', () => {
        expect(fitDescription('One.', 'x'.repeat(160), '', 'Two.')).toBe('One. Two.');
    });

    test.each([['Racketeer', 'Offset', 'an Offset'], ['Charlatan', 'Semi-hollow', 'a Semi-hollow']])(
        '%s fits in search results', (name, style, phrase) => {
            const description = modelDescription({ name, style }, [3300, 2500]);
            expect(pageTitle(modelTitle({ name, style })).length).toBeLessThanOrEqual(60);
            expect(description).toContain(`is ${phrase} style`);
            expect(description).toContain('$2,500');
            expect(description.length).toBeLessThanOrEqual(160);
        });

    test('a sold guitar is not described as for sale', () => {
        const guitar = { name: 'Jerry', model: 'Grifter', price: 7000, description: '' };
        expect(guitarDescription({ ...guitar, sold: false })).toContain('for sale at $7,000');
        expect(guitarDescription({ ...guitar, sold: true })).not.toContain('for sale');
    });

    test('photoAlt only numbers photos when there are several', () => {
        expect(photoAlt('Jerry', 1, 3)).toBe('Jerry, photo 2 of 3');
        expect(photoAlt('Jerry', 0, 1)).toBe('Jerry');
    });
});

describe('structured data', () => {
    test('text from Keystatic cannot close the script tag', () => {
        const json = serializeJsonLd({ '@type': 'Product', name: '</script><script>alert(1)</script>' });
        expect(json).not.toContain('<');
        expect(JSON.parse(json)).toEqual({
            '@context': 'https://schema.org', '@type': 'Product', name: '</script><script>alert(1)</script>',
        });
    });

    test('the business has no address or phone until they are confirmed', () => {
        const organization = organizationSchema({ site: SITE, logo: `${SITE}/logo.jpg` });
        expect(organization).toMatchObject({
            '@type': 'Organization',
            url: `${SITE}/`,
            email: 'durrantguitars@gmail.com',
            sameAs: ['https://instagram.com/durrantguitars', 'https://www.tiktok.com/@durrantguitars'],
        });
        expect(organization).not.toHaveProperty('address');
        expect(organization).not.toHaveProperty('telephone');
    });

    test('guitars are InStock until sold', () => {
        const offer = { '@type': 'Offer', price: 7000, priceCurrency: 'USD', url: product.url };
        expect(guitarSchema({ ...product, price: 7000, sold: false }))
            .toMatchObject({ offers: { ...offer, availability: 'https://schema.org/InStock' } });
        expect(guitarSchema({ ...product, price: 7000, sold: true }))
            .toMatchObject({ offers: { ...offer, availability: 'https://schema.org/SoldOut' } });
    });

    test('a guitar with no photos has no image, not an empty one', () => {
        expect(guitarSchema({ ...product, price: 7000, sold: false })).not.toHaveProperty('image');
    });

    test('model prices come from its build tiers, ignoring any without a price', () => {
        const tiers = tiersFor({ data: { tiers: [{ name: 'A', price: 3300 }, { name: 'B', price: 2500 }, { name: 'Quote', price: 0 }] } });
        expect(modelSchema({ ...product, prices: tiers.map((t) => t.price) }))
            .toMatchObject({ offers: { '@type': 'AggregateOffer', lowPrice: 2500, highPrice: 3300, offerCount: 2 } });
        expect(modelSchema({ ...product, prices: [0] })).not.toHaveProperty('offers');
    });

    test('breadcrumbs start at Home and use canonical addresses', () => {
        expect(breadcrumbSchema([{ name: 'Models', path: '/catalog' }], SITE).itemListElement).toEqual([
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Models', item: `${SITE}/catalog/` },
        ]);
    });

    test('blog posts are credited to Tom', () => {
        const post = { title: 'A build', excerpt: 'How it went.', date: new Date('2026-03-01'), url: `${SITE}/blog/a/`, site: SITE };
        expect(blogPostingSchema(post)).toMatchObject({
            '@type': 'BlogPosting', headline: 'A build', datePublished: '2026-03-01T00:00:00.000Z', author: { name: 'Tom Durrant' },
        });
        expect(blogPostingSchema(post)).not.toHaveProperty('image');
    });
});
