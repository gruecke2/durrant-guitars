# Durrant Guitars Website

The site at [www.durrantguitars.com](https://www.durrantguitars.com). Built with Astro 6 and Tailwind CSS 4, edited through Keystatic, hosted on Vercel.

- **[SITE-GUIDE.md](SITE-GUIDE.md)**: for Tom. Editing the site, adding guitars, Stripe.
- **[ROADMAP-GUIDE.md](ROADMAP-GUIDE.md)**: what's left to do, and design notes for bigger features.
- **[SEO-RECOMMENDATIONS.md](SEO-RECOMMENDATIONS.md)**: what to do next to get found on Google.

## How publishing works

Every push to `master` on GitHub makes Vercel build and publish the site. Other branches get a private preview. If a build fails, the previous version stays live.

Tom edits at `/keystatic` on the live site, and each save is a commit to `master`. **Run `git pull` before working locally.**

## Working locally

```bash
bun install
bun dev          # site at http://127.0.0.1:4321, Keystatic at /keystatic
bun run build    # production build
bun run test     # tests for the inquiry form emails and the SEO helpers
bash deploy.sh   # pull, test the build, commit everything, push
```

Under `bun dev`, Keystatic saves to files on your computer. On the live site it saves to GitHub (see `storage` in `keystatic.config.ts`).

`bun run compress-images:dry` previews shrinking the source photos, and `bun run compress-images` does it.

## Where things are

| Path | What |
|---|---|
| `src/content/` | Everything edited in Keystatic |
| `keystatic.config.ts` | The editing forms. Keep in step with `src/content.config.ts` |
| `src/content.config.ts` | Content validation |
| `src/lib/cmsImages.ts` | Drops missing or unsupported photos so they can't break a build |
| `src/lib/inventory.ts` | Buy Now and Inquire links, matching guitars to models |
| `src/data/buildTiers.ts` | Turns the build tiers from Keystatic into what pages show |
| `src/data/site.ts` | Email and social links for the footer, the Contact page and search engines |
| `src/lib/seo.ts` | Canonical URLs, generated titles and descriptions, and structured data. `Layout.astro` puts them on the page |

Never import a photo from a Keystatic-managed folder (`catalog`, `available`, `gallery`, `testimonials`, `workshop`, `blog` under `src/assets/images/site/`) directly in a page. Keystatic moves and renames photos when an entry is saved, which would break the build. Copy it elsewhere first, as `home/` does.

Guitar pages are at `/available/<file name>`. Keystatic creates the file name from the guitar's name. Don't add a `slug` field to those entries: Astro would use it as the entry's ID, and two guitars with the same slug would become one.

## Services and settings

- **Vercel**: project `durrant-guitars`, framework preset Astro.
- **GitHub App**: "Durrant Guitars Keystatic", which handles the Keystatic login. It must stay **public** so that people other than its owner can log in, and installed on this repo. Editors need write access to the repo.
- **Vercel environment variables (Production)**: `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`, `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
- **Stripe**: Payment Links only. No keys or code.
- **Resend**: sends the contact and custom build emails, to Tom and to the customer, from `src/pages/api/inquiry.ts`. Templates are in `src/lib/email/`. Needs `RESEND_API_KEY`, `INQUIRY_FROM_EMAIL` and `INQUIRY_TO_EMAIL` in Vercel (see `.env.example`) and durrantguitars.com verified in Resend. A Vercel Firewall rule ("Inquiry form rate limit") allows 5 requests per 10 minutes. It's set in Vercel, not in this repo.
- **DNS**: managed at Squarespace. The bare domain redirects to `www`.

Keep Astro at 6.4 or newer. Older 6.x versions made `/keystatic` load as a blank page in production.
