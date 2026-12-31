/** Shared look and helpers for every email the site sends. */

// The bare domain redirects to www, so emails link to www directly
export const SITE_URL = 'https://www.durrantguitars.com';

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";

export interface Email {
    subject: string;
    html: string;
    text: string;
}

export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/** For subject lines: a line break there could add extra email headers. */
export function oneLine(value: string): string {
    return value.replace(/\s+/g, ' ').trim();
}

export function multiline(value: string): string {
    return escapeHtml(value.trim()).replace(/\r?\n/g, '<br />');
}

export function link(href: string, label: string): string {
    return `<a href="${escapeHtml(href)}" style="color: #ffffff; text-decoration: underline;">${escapeHtml(label)}</a>`;
}

export function paragraph(html: string): string {
    return `<p style="margin: 0 0 16px; font-size: 16px; line-height: 1.65; color: #d4d4d4;">${html}</p>`;
}

export function note(html: string): string {
    return `<p style="margin: 20px 0 0; font-size: 13px; line-height: 1.6; color: #a3a3a3;">${html}</p>`;
}

function label(text: string): string {
    return `<p style="margin: 0 0 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #a3a3a3;">${escapeHtml(text)}</p>`;
}

/** Labelled rows. Values are HTML, so escape anything a visitor typed. */
export function details(rows: [name: string, valueHtml: string][]): string {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 24px 0 0; border-bottom: 1px solid #333333;">
${rows
    .map(
        ([name, value]) => `<tr><td style="padding: 14px 0; border-top: 1px solid #333333;">
${label(name)}
<p style="margin: 0; font-size: 16px; line-height: 1.45; color: #ffffff; word-break: break-word;">${value}</p>
</td></tr>`,
    )
    .join('\n')}
</table>`;
}

export function callout(title: string, bodyHtml: string): string {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin: 24px 0 0;">
<tr><td bgcolor="#262626" style="padding: 18px 20px; background-color: #262626; border-left: 3px solid #b20404;">
${label(title)}
<p style="margin: 6px 0 0; font-size: 15px; line-height: 1.65; color: #f5f5f5; word-break: break-word;">${bodyHtml}</p>
</td></tr>
</table>`;
}

export function button(href: string, text: string): string {
    return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 28px 0 0;">
<tr><td bgcolor="#b20404" style="background-color: #b20404; border-radius: 4px;">
<a href="${escapeHtml(href)}" style="display: inline-block; padding: 14px 26px; font-size: 13px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: #ffffff; text-decoration: none;">${escapeHtml(text)}</a>
</td></tr>
</table>`;
}

/** PNGs, because Gmail and Outlook don't show SVGs. The alt text stands in if images are blocked. */
function socialIcon(href: string, name: string, file: string, assetBase: string): string {
    return `<td style="padding: 0 6px;"><a href="${href}" style="display: block; padding: 8px; font-size: 13px; color: #ffffff; text-decoration: none;"><img src="${assetBase}/email/${file}" width="24" height="24" alt="${name}" style="display: block; border: 0; font-size: 13px; color: #ffffff;" /></a></td>`;
}

interface LayoutOptions {
    /** Inbox preview text */
    preview: string;
    heading: string;
    body: string;
    /** File in `public/email/` shown full width under the logo */
    photo?: { file: string; alt: string };
    /** Where images load from. The live site, unless previewing locally. */
    assetBase?: string;
}

export function layout({ preview, heading, body, photo, assetBase = SITE_URL }: LayoutOptions): string {
    const photoRow = photo
        ? `<tr><td bgcolor="#000000" style="background-color: #000000;">
<img src="${assetBase}/email/${photo.file}" width="600" alt="${escapeHtml(photo.alt)}" style="display: block; width: 100%; max-width: 600px; height: auto; border: 0;" />
</td></tr>`
        : '';

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${escapeHtml(heading)}</title>
<style>
:root { color-scheme: dark; supported-color-schemes: dark; }
@media only screen and (max-width: 480px) {
  .outer { padding: 0 !important; }
  .pad { padding-left: 22px !important; padding-right: 22px !important; }
}
</style>
</head>
<body bgcolor="#0a0a0a" style="margin: 0; padding: 0; background-color: #0a0a0a; font-family: ${SANS}; -webkit-font-smoothing: antialiased;">
<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">${escapeHtml(preview)}${'&nbsp;&zwnj;'.repeat(40)}</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#0a0a0a" style="background-color: #0a0a0a;">
<tr><td align="center" class="outer" style="padding: 32px 16px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#171717" style="max-width: 600px; background-color: #171717;">
<tr><td align="center" bgcolor="#0a0a0a" style="padding: 20px 24px 24px; background-color: #0a0a0a; border-bottom: 2px solid #b20404;">
<a href="${SITE_URL}" style="text-decoration: none; color: #ffffff; font-family: ${SERIF}; font-size: 26px;"><img src="${assetBase}/email/logo.png" width="320" alt="Durrant Guitars" style="display: block; width: 320px; max-width: 100%; height: auto; border: 0; color: #ffffff;" /></a>
</td></tr>
${photoRow}
<tr><td class="pad" style="padding: 36px 40px 40px;">
<h1 style="margin: 0 0 18px; font-family: ${SERIF}; font-size: 30px; line-height: 1.2; font-weight: 700; color: #ffffff;">${escapeHtml(heading)}</h1>
${body}
</td></tr>
<tr><td class="pad" align="center" bgcolor="#0a0a0a" style="padding: 24px 40px 32px; background-color: #0a0a0a;">
<p style="margin: 0 0 8px; font-size: 13px; line-height: 1.6; color: #a3a3a3;">Durrant Guitars &middot; Salt Lake City, UT</p>
<p style="margin: 0 0 12px; font-size: 13px; line-height: 1.6; color: #a3a3a3;">${link(SITE_URL, 'durrantguitars.com')}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
${socialIcon('https://instagram.com/durrantguitars', 'Instagram', 'instagram.png', assetBase)}
${socialIcon('https://www.tiktok.com/@durrantguitars', 'TikTok', 'tiktok.png', assetBase)}
</tr></table>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
