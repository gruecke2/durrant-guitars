import {
    button,
    callout,
    details,
    escapeHtml,
    layout,
    link,
    multiline,
    note,
    oneLine,
    paragraph,
    SITE_URL,
    type Email,
} from './layout';

export interface Inquiry {
    name: string;
    email: string;
    message: string;
    /** Only on custom build inquiries */
    build?: {
        phone: string;
        /** From the catalog, or undefined for “Other / Fully Custom” */
        model?: string;
        /** From the build tiers, or undefined if the form sent one we don't know */
        tier?: { headline: string; priceFormatted: string };
        photoCount: number;
    };
}

const GALLERY_URL = `${SITE_URL}/gallery`;
const signature = ['--', 'Durrant Guitars, Salt Lake City, UT', SITE_URL];

function photos(count: number): string {
    return count === 0 ? 'None' : `${count} attached`;
}

/**
 * The name is the only thing a visitor typed that goes in a confirmation, since
 * anyone could enter someone else's address. Anything unlike a name is dropped.
 */
export function greetingName(name: string): string {
    const first = name.trim().split(/\s+/)[0] ?? '';
    return /^[\p{L}\p{M}'’-]{1,30}$/u.test(first) ? first : 'there';
}

/** To Tom. Tier names stay out of the subject and preview: one could trip a spam filter. */
export function alertEmail(inquiry: Inquiry, assetBase?: string): Email {
    const { name, email, message, build } = inquiry;
    const model = build && (build.model ?? 'Fully custom');
    const subject = oneLine(build ? `New build inquiry: ${model} — ${name}` : `New message from ${name}`);
    const replySubject = build ? 'Your Durrant Guitars build' : 'Your message to Durrant Guitars';
    const address = encodeURIComponent(email).replace('%40', '@');
    const tier = build?.tier;

    const rows: [string, string][] = [
        ['Name', escapeHtml(name)],
        ['Email', link(`mailto:${address}`, email)],
    ];
    const lines = [`Name: ${oneLine(name)}`, `Email: ${email}`];
    if (build) {
        rows.push(
            ['Phone', build.phone ? link(`tel:${build.phone.replace(/[^\d+]/g, '')}`, build.phone) : 'Not given'],
            ['Model', escapeHtml(model!)],
            ['Build tier', tier ? escapeHtml(`${tier.headline}, from ${tier.priceFormatted}`) : 'Not given'],
            ['Reference photos', photos(build.photoCount)],
        );
        lines.push(
            `Phone: ${oneLine(build.phone) || 'Not given'}`,
            `Model: ${model}`,
            `Build tier: ${tier ? `${tier.headline}, from ${tier.priceFormatted}` : 'Not given'}`,
            `Reference photos: ${photos(build.photoCount)}`,
        );
    }

    const heading = build ? 'New build inquiry' : 'New message';
    const messageTitle = build ? 'Their vision' : 'Message';
    return {
        subject,
        html: layout({
            preview: oneLine(message).slice(0, 120),
            heading,
            assetBase,
            body: [
                details(rows),
                callout(messageTitle, multiline(message)),
                button(`mailto:${address}?subject=${encodeURIComponent(replySubject)}`, 'Reply'),
                note('Replying to this email goes straight to them, too.'),
            ].join('\n'),
        }),
        text: [
            heading.toUpperCase(),
            '',
            ...lines,
            '',
            `${messageTitle}:`,
            message.trim(),
            '',
            'Reply to this email to write back to them.',
        ].join('\n'),
    };
}

/** To the customer. */
export function confirmationEmail(inquiry: Inquiry, assetBase?: string): Email {
    const name = greetingName(inquiry.name);
    const { build } = inquiry;

    if (!build) {
        return {
            subject: 'Tom got your message',
            html: layout({
                preview: 'It landed safely. Tom will be in touch.',
                heading: 'Message received.',
                assetBase,
                body: [
                    paragraph(`Hey ${escapeHtml(name)},`),
                    paragraph('Your message landed safely, and Tom will be in touch. A real person, with sawdust on him.'),
                    paragraph('Forgot something? Just reply to this email.'),
                    button(GALLERY_URL, 'See past builds'),
                ].join('\n'),
            }),
            text: [
                `Hey ${name},`,
                '',
                'Your message landed safely, and Tom will be in touch. A real person, with sawdust on him.',
                '',
                'Forgot something? Just reply to this email.',
                '',
                `See past builds: ${GALLERY_URL}`,
                '',
                ...signature,
            ].join('\n'),
        };
    }

    const model = build.model ? `The ${build.model}` : 'Fully custom';
    const rows: [string, string][] = [['Model', model]];
    if (build.tier) rows.push(['Build tier', build.tier.headline], ['Starts at', build.tier.priceFormatted]);
    if (build.photoCount > 0) rows.push(['Reference photos', `${build.photoCount} received`]);

    const received = 'Your build inquiry is in, and it’s going to a real person, with sawdust on him.';
    const next = 'Tom will look it over and get back to you within 48 hours to set up a consultation.';
    const more = 'Changed your mind about the wood, the pickups, or everything? Just reply to this email.';
    const pricing = 'Tier pricing is a starting point. Final quotes depend on materials, complexity, and timeline.';
    return {
        subject: 'Your build inquiry is in',
        html: layout({
            preview: 'Tom will get back to you within 48 hours.',
            heading: 'So it begins.',
            photo: { file: 'con-artist.jpg', alt: 'A purple flame-top Con Artist with gold hardware' },
            assetBase,
            body: [
                paragraph(`Hey ${escapeHtml(name)},`),
                paragraph(`${received} ${next}`),
                paragraph(more),
                details(rows.map(([key, value]) => [key, escapeHtml(value)])),
                build.tier ? note(pricing) : '',
                button(GALLERY_URL, 'See past builds'),
            ].join('\n'),
        }),
        text: [
            `Hey ${name},`,
            '',
            `${received} ${next}`,
            '',
            more,
            '',
            ...rows.map(([key, value]) => `${key}: ${value}`),
            ...(build.tier ? ['', pricing] : []),
            '',
            `See past builds: ${GALLERY_URL}`,
            '',
            ...signature,
        ].join('\n'),
    };
}
