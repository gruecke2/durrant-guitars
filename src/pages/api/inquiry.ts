import type { APIRoute } from 'astro';
import { getSecret } from 'astro:env/server';
import { Resend } from 'resend';
import { SHARED_TIERS, tiersFor, type TierInput } from '../../data/buildTiers';
import { createInquiryHandler } from '../../lib/inquiryHandler';

export const prerender = false;

// Read directly rather than with getCollection, which would bundle every catalog photo
const catalog = Object.values(
    import.meta.glob<{ name: string; tiers?: TierInput[] }>('../../content/catalog/*.json', {
        eager: true,
        import: 'default',
    }),
);

export const POST: APIRoute = createInquiryHandler({
    getEnv: getSecret,
    send: (apiKey, email) => new Resend(apiKey).emails.send(email),
    tiersForModel: (name) => {
        const model = catalog.find((m) => m.name === name);
        return model && tiersFor({ data: { tiers: model.tiers ?? [] } });
    },
    sharedTiers: SHARED_TIERS,
});
