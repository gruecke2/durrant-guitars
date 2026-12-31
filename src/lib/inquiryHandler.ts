import type { BuildTier } from '../data/buildTiers';
import { alertEmail, confirmationEmail, type Inquiry } from './email/inquiryEmails';
import { MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_PROBLEMS, photoType } from './inquiryLimits';

export interface OutgoingEmail {
    from: string;
    to: string[];
    replyTo: string;
    subject: string;
    html: string;
    text: string;
    attachments?: { filename: string; content: Buffer; contentType: string }[];
}

interface Dependencies {
    getEnv: (key: string) => string | undefined;
    send: (apiKey: string, email: OutgoingEmail) => Promise<{ error: unknown }>;
    /** Tiers for a catalog model, or undefined if there's no such model */
    tiersForModel: (name: string) => BuildTier[] | undefined;
    sharedTiers: BuildTier[];
}

class InvalidInquiry extends Error {}

const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;

function field(form: FormData, name: string, maxLength: number): string {
    const value = form.get(name);
    return typeof value === 'string' ? value.trim().slice(0, maxLength) : '';
}

async function readPhotos(form: FormData) {
    // An empty file input still sends one empty file
    const files = form.getAll('reference_images').filter((f): f is File => f instanceof File && f.size > 0);
    if (files.length > MAX_PHOTOS) throw new InvalidInquiry(PHOTO_PROBLEMS.count);
    if (files.reduce((sum, f) => sum + f.size, 0) > MAX_PHOTO_BYTES) {
        throw new InvalidInquiry(PHOTO_PROBLEMS.total);
    }
    return Promise.all(
        files.map(async (file, i) => {
            const content = Buffer.from(await file.arrayBuffer());
            const type = photoType(content);
            if (!type) throw new InvalidInquiry(PHOTO_PROBLEMS.type);
            return { filename: `reference-${i + 1}.${type.extension}`, content, contentType: type.contentType };
        }),
    );
}

export function createInquiryHandler({ getEnv, send, tiersForModel, sharedTiers }: Dependencies) {
    return async ({ request }: { request: Request }): Promise<Response> => {
        const wantsJson = request.headers.get('accept')?.includes('application/json');
        const respond = (status: number, message: string) =>
            wantsJson
                ? Response.json({ success: status === 200, message }, { status })
                : new Response(message, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });

        let form: FormData;
        try {
            form = await request.formData();
        } catch {
            return respond(400, 'That didn’t come through properly. Please try again.');
        }

        const isBuild = form.get('form') === 'build';
        const sent = isBuild
            ? 'Inquiry sent. Tom will get back to you within 48 hours.'
            : 'Message sent. Tom will be in touch.';

        // Hidden field that only bots fill in. Look successful so they don't retry.
        if (field(form, '_honey', 10)) return respond(200, sent);

        const inquiry: Inquiry = {
            name: field(form, 'name', 200),
            email: field(form, 'email', 254),
            message: field(form, isBuild ? 'vision' : 'message', 10_000),
        };
        let attachments: OutgoingEmail['attachments'] = [];
        try {
            if (!inquiry.name || !inquiry.email || !inquiry.message) {
                throw new InvalidInquiry('Please fill in your name, email, and message.');
            }
            if (!EMAIL.test(inquiry.email)) throw new InvalidInquiry('Please check your email address.');

            if (isBuild) {
                attachments = await readPhotos(form);
                const model = field(form, 'baseModel', 100);
                const modelTiers = tiersForModel(model);
                const tierSlug = field(form, 'buildTier', 100);
                inquiry.build = {
                    phone: field(form, 'phone', 50),
                    model: modelTiers && model,
                    tier: (modelTiers ?? sharedTiers).find((t) => t.slug === tierSlug),
                    photoCount: attachments.length,
                };
            }
        } catch (error) {
            if (error instanceof InvalidInquiry) return respond(400, error.message);
            throw error;
        }

        const apiKey = getEnv('RESEND_API_KEY');
        const from = getEnv('INQUIRY_FROM_EMAIL');
        const to = (getEnv('INQUIRY_TO_EMAIL') ?? '').split(',').map((a) => a.trim()).filter(Boolean);
        const failed = 'Something went wrong on our end, and your message wasn’t sent.';
        if (!apiKey || !from || to.length === 0) {
            console.error('[inquiry] Set RESEND_API_KEY, INQUIRY_FROM_EMAIL and INQUIRY_TO_EMAIL.');
            return respond(500, failed);
        }

        const trySend = async (email: OutgoingEmail) => {
            try {
                return (await send(apiKey, email)).error ?? null;
            } catch (error) {
                return error;
            }
        };

        const alertError = await trySend({
            from,
            to,
            replyTo: inquiry.email,
            ...alertEmail(inquiry),
            ...(attachments.length > 0 ? { attachments } : {}),
        });
        if (alertError) {
            console.error('[inquiry] Could not email the inquiry:', alertError);
            return respond(502, failed);
        }

        // Tom has the inquiry by now, so a failure here isn't the visitor's problem
        const confirmationError = await trySend({
            from,
            to: [inquiry.email],
            replyTo: to[0],
            ...confirmationEmail(inquiry),
        });
        if (confirmationError) console.warn('[inquiry] Could not send the confirmation:', confirmationError);

        return respond(200, sent);
    };
}
