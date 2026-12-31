import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { cmsImage, cmsImages } from './lib/cmsImages';

const catalog = defineCollection({
    loader: glob({ pattern: "**/*.{json,yaml}", base: "./src/content/catalog" }),
    schema: ({ image }) => z.object({
        name: z.string(),
        slug: z.string(),
        style: z.string(),
        tagline: z.string(),
        description: z.string(),
        /** Empty means the shared tiers in `src/content/build-tiers.json`. */
        tiers: z.array(z.object({
            name: z.string(),
            price: z.number(),
            includesPrevious: z.boolean().optional(),
            includes: z.string().optional(),
        })).default([]),
        /** Optional notes for reference; not shown on the site. */
        specs: z.record(z.string(), z.string()).optional(),
        images: cmsImages(image, 'src/content/catalog'),
    }),
});

const available = defineCollection({
    loader: glob({ pattern: "**/*.{json,yaml}", base: "./src/content/available" }),
    schema: ({ image }) => z.object({
        name: z.string(),
        model: z.string(),
        price: z.number(),
        status: z.enum(['available', 'sold']),
        description: z.string(),
        stripePaymentLink: z.string().url().optional(),
        images: cmsImages(image, 'src/content/available'),
        specs: z.any(),
    }),
});

const gallery = defineCollection({
    loader: glob({ pattern: "**/*.{json,yaml}", base: "./src/content/gallery" }),
    schema: ({ image }) => z.object({
        title: z.string(),
        model: z.string().optional(),
        description: z.string().optional(),
        images: cmsImages(image, 'src/content/gallery'),
        date: z.string().optional()
    })
});

const testimonials = defineCollection({
    loader: glob({ pattern: "**/*.{json,yaml}", base: "./src/content/testimonials" }),
    schema: ({ image }) => z.object({
        name: z.string(),
        role: z.string().optional(),
        quote: z.string(),
        photo: cmsImage(image, 'src/content/testimonials'),
        order: z.number().optional(),
    }),
});

const posts = defineCollection({
    loader: glob({ pattern: "**/*.{md,mdx,mdoc}", base: "./src/content/posts" }),
    schema: ({ image }) => z.object({
        title: z.string(),
        date: z.coerce.date(),
        excerpt: z.string(),
        // Posts live one folder deeper: src/content/posts/<post>/index.mdoc
        coverImage: cmsImage(image, 'src/content/posts/_'),
        draft: z.boolean().default(false),
    }),
});

export const collections = { catalog, available, testimonials, gallery, posts };
