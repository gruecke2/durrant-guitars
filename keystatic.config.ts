import { config, fields, collection, singleton } from '@keystatic/core';

const tiersField = (description: string) =>
    fields.array(
        fields.object({
            name: fields.text({ label: 'Tier name', description: 'Just the name. "Tier 1", "Tier 2" and so on are added from the order.', validation: { isRequired: true } }),
            price: fields.integer({ label: 'Starts at ($)', validation: { isRequired: true, min: 0 } }),
            includesPrevious: fields.checkbox({ label: 'Start the list with "Everything in (previous tier), plus:"', defaultValue: false }),
            includes: fields.text({ label: "What's included", description: 'One item per line.', multiline: true }),
        }),
        {
            label: 'Build tiers',
            description,
            itemLabel: (props) => `${props.fields.name.value || 'New tier'} — $${(props.fields.price.value ?? 0).toLocaleString('en-US')}`,
        },
    );

export default config({
    // Live site: saves are commits to GitHub, which Vercel then publishes.
    // `bun dev`: saves are plain files on this computer.
    storage: import.meta.env.PROD
        ? { kind: 'github', repo: 'gruecke2/durrant-guitars' }
        : { kind: 'local' },

    collections: {
        // ─── Catalog Models ───────────────────────────────────────────
        catalog: collection({
            label: 'Catalog Models',
            slugField: 'name',
            path: 'src/content/catalog/*',
            format: { data: 'json' },
            schema: {
                name: fields.slug({ name: { label: 'Model Name', validation: { isRequired: true } } }),
                slug: fields.text({ label: 'URL Slug', validation: { isRequired: true } }),
                style: fields.text({ label: 'Style (e.g. Tele, Offset, Single Cut)', validation: { isRequired: true } }),
                tagline: fields.text({ label: 'Tagline', validation: { isRequired: true } }),
                description: fields.text({ label: 'Description', multiline: true, validation: { isRequired: true } }),
                tiers: tiersField('Prices and what each tier includes, for this model only. Drag to reorder. Remove them all to use the shared Build Tiers.'),
                specs: fields.object({
                    body: fields.text({ label: 'Body', validation: { isRequired: false } }),
                    neck: fields.text({ label: 'Neck', validation: { isRequired: false } }),
                    fretboard: fields.text({ label: 'Fretboard', validation: { isRequired: false } }),
                    pickups: fields.text({ label: 'Pickups', validation: { isRequired: false } }),
                    bridge: fields.text({ label: 'Bridge', validation: { isRequired: false } }),
                }, {
                    label: 'Model notes (optional)',
                    description: 'For your reference only. These are not shown on the site.',
                }),
                images: fields.array(
                    fields.image({
                        label: 'Photo',
                        directory: 'src/assets/images/site/catalog',
                        publicPath: '../../assets/images/site/catalog/',
                    }),
                    {
                        label: 'Photos',
                        itemLabel: (props) => {
                            const val = props.value;
                            if (val && typeof val === 'object' && 'filename' in val) {
                                return (val as { filename: string }).filename;
                            }
                            return 'Photo';
                        },
                    },
                ),
            },
        }),

        // ─── Available Inventory ──────────────────────────────────────
        available: collection({
            label: 'Available Inventory',
            slugField: 'name',
            path: 'src/content/available/*',
            format: { data: 'json' },
            schema: {
                name: fields.slug({
                    name: { label: 'Guitar Name', validation: { isRequired: true } },
                    slug: { label: 'Web address', description: 'Filled in from the name. The page is at durrantguitars.com/available/<this>. Avoid changing it once the page has been shared.' },
                }),
                model: fields.text({ label: 'Model', description: 'e.g. Grifter. If it matches a catalog model, the page links to it.', validation: { isRequired: true } }),
                price: fields.integer({ label: 'Price ($)', validation: { isRequired: true } }),
                status: fields.select({
                    label: 'Status',
                    options: [
                        { label: 'Available', value: 'available' },
                        { label: 'Sold', value: 'sold' },
                    ],
                    defaultValue: 'available',
                }),
                description: fields.text({ label: 'Description', multiline: true, validation: { isRequired: true } }),
                stripePaymentLink: fields.url({
                    label: 'Stripe Payment Link',
                    description: 'Shows a Buy Now button. Leave empty to show Inquire instead. Test links (containing "test_") are ignored. In Stripe, limit the link to 1 payment and match the price above.',
                }),
                images: fields.array(
                    fields.image({
                        label: 'Photo',
                        directory: 'src/assets/images/site/available',
                        publicPath: '../../assets/images/site/available/',
                    }),
                    {
                        label: 'Photos',
                        itemLabel: (props) => {
                            const val = props.value;
                            if (val && typeof val === 'object' && 'filename' in val) {
                                return (val as { filename: string }).filename;
                            }
                            return 'Photo';
                        },
                    },
                ),
                specs: fields.object({
                    body: fields.text({ label: 'Body' }),
                    finish: fields.text({ label: 'Finish' }),
                    neck: fields.text({ label: 'Neck' }),
                    fretboard: fields.text({ label: 'Fretboard' }),
                    pickups: fields.text({ label: 'Pickups' }),
                    bridge: fields.text({ label: 'Bridge' }),
                    weight: fields.text({ label: 'Weight' }),
                }, { label: 'Specifications' }),
            },
        }),

        // ─── Gallery / Past Builds ────────────────────────────────────
        gallery: collection({
            label: 'Gallery',
            slugField: 'title',
            path: 'src/content/gallery/*',
            format: { data: 'json' },
            schema: {
                title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
                model: fields.text({ label: 'Model' }),
                description: fields.text({ label: 'Description', multiline: true }),
                images: fields.array(
                    fields.image({
                        label: 'Photo',
                        directory: 'src/assets/images/site/gallery',
                        publicPath: '../../assets/images/site/gallery/',
                    }),
                    {
                        label: 'Photos',
                        itemLabel: (props) => {
                            const val = props.value;
                            if (val && typeof val === 'object' && 'filename' in val) {
                                return (val as { filename: string }).filename;
                            }
                            return 'Photo';
                        },
                    },
                ),
                date: fields.text({ label: 'Date (YYYY-MM-DD)' }),
            },
        }),

        // ─── Testimonials ─────────────────────────────────────────────
        testimonials: collection({
            label: 'Testimonials',
            slugField: 'name',
            path: 'src/content/testimonials/*',
            format: { data: 'json' },
            schema: {
                name: fields.slug({ name: { label: 'Customer Name', validation: { isRequired: true } } }),
                role: fields.text({ label: 'Role / Title' }),
                quote: fields.text({ label: 'Quote', multiline: true, validation: { isRequired: true } }),
                photo: fields.image({
                    label: 'Photo',
                    directory: 'src/assets/images/site/testimonials',
                    publicPath: '../../assets/images/site/testimonials/',
                }),
                order: fields.integer({ label: 'Display Order' }),
            },
        }),

        // ─── Blog Posts ───────────────────────────────────────────
        posts: collection({
            label: 'Blog Posts',
            slugField: 'title',
            path: 'src/content/posts/*/',
            format: { contentField: 'content' },
            entryLayout: 'content',
            schema: {
                title: fields.slug({ name: { label: 'Title', validation: { isRequired: true } } }),
                date: fields.date({ label: 'Publish Date', validation: { isRequired: true } }),
                excerpt: fields.text({ label: 'Excerpt', multiline: true, validation: { isRequired: true } }),
                coverImage: fields.image({
                    label: 'Cover Image',
                    directory: 'src/assets/images/site/blog',
                    publicPath: '../../../assets/images/site/blog/',
                }),
                draft: fields.checkbox({ label: 'Draft', defaultValue: false }),
                content: fields.markdoc({ label: 'Content' }),
            },
        }),
    },

    singletons: {
        // ─── Shared Build Tiers ───────────────────────────────────────
        buildTiers: singleton({
            label: 'Build Tiers (shared)',
            path: 'src/content/build-tiers',
            format: { data: 'json' },
            schema: {
                tiers: tiersField('Used for "Other / Fully Custom" on the build form, and for any model with no tiers of its own. To change one model, edit it in Catalog Models.'),
            },
        }),

        // ─── Navigation Links ─────────────────────────────────────────
        navLinks: singleton({
            label: 'Navigation Links',
            path: 'src/content/navLinks',
            format: { data: 'json' },
            schema: {
                links: fields.array(
                    fields.object({
                        label: fields.text({ label: 'Label', validation: { isRequired: true } }),
                        href: fields.text({ label: 'URL', validation: { isRequired: true } }),
                        isVisible: fields.checkbox({ label: 'Visible', defaultValue: true, description: 'Uncheck to hide this link from the site.' }),
                        isCta: fields.checkbox({ label: 'Is CTA Button', defaultValue: false, description: 'Style this link as a Call-To-Action button.' }),
                    }),
                    {
                        label: 'Links',
                        itemLabel: (props) => props.fields.label.value || 'Link',
                    }
                ),
            },
        }),

        // ─── Workshop Photos (Masonry Grid) ───────────────────────────
        workshopPhotos: singleton({
            label: 'Workshop Photos',
            path: 'src/content/workshop-photos',
            format: { data: 'json' },
            schema: {
                photos: fields.array(
                    fields.image({
                        label: 'Photo',
                        directory: 'src/assets/images/site/workshop',
                        publicPath: '../../assets/images/site/workshop/',
                    }),
                    {
                        label: 'Workshop Photos',
                        description: 'These appear in the masonry grid on the Gallery page.',
                        itemLabel: (props) => {
                            const val = props.value;
                            if (val && typeof val === 'object' && 'filename' in val) {
                                return (val as { filename: string }).filename;
                            }
                            return 'Photo';
                        },
                    },
                ),
            },
        }),
    },
});
