import { describe, expect, test } from 'bun:test';
import type { BuildTier } from '../src/data/buildTiers';
import { alertEmail, confirmationEmail, greetingName } from '../src/lib/email/inquiryEmails';
import { createInquiryHandler, type OutgoingEmail } from '../src/lib/inquiryHandler';

const FROM = 'Durrant Guitars <inquiries@durrantguitars.com>';
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
const tier = (name: string, price: string): BuildTier => ({
    slug: name.toLowerCase().replaceAll(' ', '-'),
    headline: `Tier — ${name}`,
    price: Number(price.replace(/\D/g, '')),
    priceFormatted: price,
    bullets: [],
});

const contact = { form: 'contact', name: 'Sarah Jenkins', email: 'sarah@example.com', message: 'Is Jerry still available?' };
const build = {
    form: 'build',
    name: 'Sarah Jenkins',
    email: 'sarah@example.com',
    phone: '(801) 555-0194',
    baseModel: 'Swindler',
    buildTier: 'questionable',
    vision: 'Something loud.\nAnd purple.',
};

async function submit(
    fields: Record<string, string>,
    { photos = [], errors = [], env = {}, accept = 'application/json' }: {
        photos?: File[];
        errors?: unknown[];
        env?: Record<string, string | undefined>;
        accept?: string;
    } = {},
) {
    const sent: OutgoingEmail[] = [];
    const settings: Record<string, string | undefined> = {
        RESEND_API_KEY: 're_test',
        INQUIRY_FROM_EMAIL: FROM,
        INQUIRY_TO_EMAIL: 'tom@example.com, shop@example.com',
        ...env,
    };
    const handler = createInquiryHandler({
        getEnv: (key) => settings[key],
        send: async (_key, email) => ({ error: errors[sent.push(email) - 1] ?? null }),
        tiersForModel: (name) => (name === 'Swindler' ? [tier('Questionable', '$3,300')] : undefined),
        sharedTiers: [tier('Questionable', '$9,999'), tier('Fuck You Money', '$5,500')],
    });
    const body = new FormData();
    for (const [key, value] of Object.entries(fields)) body.append(key, value);
    for (const photo of photos) body.append('reference_images', photo);
    const response = await handler({
        request: new Request('https://www.durrantguitars.com/api/inquiry', { method: 'POST', body, headers: { accept } }),
    });
    return { status: response.status, body: await response.text(), sent };
}

describe('sending', () => {
    test('a contact message goes to Tom, with a confirmation to the customer', async () => {
        const { status, sent } = await submit(contact);
        expect(status).toBe(200);
        expect(sent).toHaveLength(2);
        expect(sent[0]).toMatchObject({
            from: FROM,
            to: ['tom@example.com', 'shop@example.com'],
            replyTo: 'sarah@example.com',
            subject: 'New message from Sarah Jenkins',
        });
        expect(sent[0]!.html).toContain('Is Jerry still available?');
        expect(sent[1]).toMatchObject({ from: FROM, to: ['sarah@example.com'], replyTo: 'tom@example.com' });
    });

    test('a build inquiry uses the chosen model’s own tier and attaches photos for Tom only', async () => {
        const { status, sent } = await submit(build, { photos: [new File([JPEG], 'IMG 1.png'), new File([], '')] });
        expect(status).toBe(200);
        expect(sent[0]!.subject).toBe('New build inquiry: Swindler — Sarah Jenkins');
        expect(sent[0]!.html).toContain('$3,300');
        expect(sent[0]!.html).toContain('Something loud.<br />And purple.');
        expect(sent[0]!.attachments).toEqual([
            { filename: 'reference-1.jpg', content: Buffer.from(JPEG), contentType: 'image/jpeg' },
        ]);
        expect(sent[1]!.attachments).toBeUndefined();
        expect(sent[1]!.html).toContain('1 received');
    });

    test('a fully custom build uses the shared tiers', async () => {
        const { sent } = await submit({ ...build, baseModel: 'Other', buildTier: 'fuck-you-money' });
        expect(sent[0]!.html).toContain('$5,500');
        for (const email of sent) expect(email.subject).not.toContain('Fuck');
    });

    test('an unknown tier still gets through', async () => {
        const { status, sent } = await submit({ ...build, buildTier: 'gone' });
        expect(status).toBe(200);
        expect(sent[0]!.html).toContain('Not given');
    });

    test('without JavaScript, the reply is plain text', async () => {
        expect((await submit(contact, { accept: 'text/html' })).body).toBe('Message sent. Tom will be in touch.');
    });
});

describe('rejecting', () => {
    test.each([
        ['no name', { ...contact, name: ' ' }],
        ['no message', { ...contact, message: '' }],
        ['a bad email', { ...contact, email: 'nope' }],
        ['two emails', { ...contact, email: 'a@example.com,b@example.com' }],
    ])('%s', async (_name, fields) => {
        const { status, sent } = await submit(fields);
        expect(status).toBe(400);
        expect(sent).toHaveLength(0);
    });

    test.each([
        ['files that aren’t photos', [new File(['<svg></svg>'], 'photo.jpg', { type: 'image/jpeg' })]],
        ['a program renamed to .jpg', [new File(['MZ\x90\x00 not a photo'], 'photo.jpg', { type: 'image/jpeg' })]],
        ['one bad file among good ones', [new File([JPEG], 'a.jpg'), new File(['%PDF-1.7 hello'], 'b.jpg')]],
        ['photos that are too large', [new File([JPEG, new Uint8Array(4_000_000)], 'big.jpg')]],
        ['too many photos', Array.from({ length: 11 }, () => new File([JPEG], 'a.jpg'))],
    ])('%s', async (_name, photos) => {
        const { status, sent } = await submit(build, { photos });
        expect(status).toBe(400);
        expect(sent).toHaveLength(0);
    });

    test('bots get a success message but nothing is sent', async () => {
        const { status, sent } = await submit({ ...contact, _honey: 'x' });
        expect(status).toBe(200);
        expect(sent).toHaveLength(0);
    });
});

describe('failing', () => {
    test('says so when Tom’s email fails, and skips the confirmation', async () => {
        const { status, sent } = await submit(contact, { errors: [{ message: 'Domain not verified' }] });
        expect(status).toBe(502);
        expect(sent).toHaveLength(1);
    });

    test('still succeeds when only the confirmation fails', async () => {
        expect((await submit(contact, { errors: [null, { message: 'Bounced' }] })).status).toBe(200);
    });

    test.each(['RESEND_API_KEY', 'INQUIRY_FROM_EMAIL', 'INQUIRY_TO_EMAIL'])('without %s', async (key) => {
        const { status, sent } = await submit(contact, { env: { [key]: undefined } });
        expect(status).toBe(500);
        expect(sent).toHaveLength(0);
    });
});

describe('templates', () => {
    const hostile = {
        name: 'Eve<script>\r\nBcc: victim@example.com',
        email: 'eve@example.com',
        message: '<img src=x onerror=alert(1)> buy at spam.example',
    };

    test('escape what visitors type', () => {
        const { html, subject } = alertEmail(hostile);
        expect(html).not.toContain('<script>');
        expect(html).not.toContain('<img src=x');
        expect(subject).not.toMatch(/[\r\n]/);
    });

    test('confirmations never repeat the message or an odd name', () => {
        const { html, text } = confirmationEmail(hostile);
        for (const body of [html, text]) {
            expect(body).not.toContain('spam.example');
            expect(body).not.toContain('Eve');
            expect(body).toContain('Hey there,');
        }
    });

    test('greet by first name', () => {
        expect(greetingName('José Álvarez')).toBe('José');
        expect(greetingName('www.spam.example')).toBe('there');
    });
});
