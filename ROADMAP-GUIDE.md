# Roadmap

What's left to do, and notes on the bigger ideas. How things work today is in [README.md](README.md) and [SITE-GUIDE.md](SITE-GUIDE.md).

## To do

### Stripe
The site side is done: guitar pages, Buy Now, and a thank-you page. A full test purchase worked in a Stripe sandbox on December 30, 2026. Steps are in [SITE-GUIDE.md](SITE-GUIDE.md#selling-with-stripe).

- [ ] Tom: check the live Stripe account is verified, with a bank account, receipts and sale notifications on
- [ ] Tom: choose payment methods. The sandbox checkout also offered Klarna, Affirm, Cash App and Amazon Pay, so check the fees
- [ ] Tom: decide where guitars ship and who pays
- [ ] Tom: write refund and shipping policies, then add a page for them (Stripe recommends publishing both)
- [ ] Tom: ask an accountant about sales tax
- [ ] Do one real purchase on the live account, then refund it
- [ ] Replace the placeholder links on the two sold guitars, or clear them

### Content
- [ ] Tom: review each model's build tiers. They all started with the same list, so the semi-hollow Charlatan says "Solid body" in Tier 1
- [ ] Check the catalog specs against the real models
- [ ] Bring in the remaining photos from Google Drive

### Forms
- [ ] Spam protection on the contact and custom build forms (captcha is turned off)

### Search and sharing
- [ ] Fix page titles that say "Durrant Guitars" twice
- [ ] Add a sitemap and `robots.txt`
- [ ] Add preview images for links shared on social media

### Hosting
- [ ] Check whether Vercel's Hobby plan allows a site that sells things

## Ideas

### Make Stripe links from Keystatic
**The direction we're leaning, not built yet.** Keystatic stays the only inventory. Stripe just takes the payment, so nobody has to keep names and prices matching in two systems.

Today the name and price are typed into both. Instead, a script Garret runs, something like `bun run stripe:link jerry`, would:

1. Read the guitar's name and price from `src/content/available/<guitar>.json`. Stop if it's sold or has no price.
2. Show what it's about to create, and ask first if it's the live account.
3. Create the Stripe product and Payment Link.
4. Write the link into the guitar's `stripePaymentLink` field, ready to commit.

If the price changed, it would make a new link and deactivate the old one. If the guitar is marked sold, it would deactivate the link.

These settings worked in the sandbox test, using `stripe payment_links create`:

| Setting | Value |
|---|---|
| `restrictions[completed_sessions][limit]` | `1` |
| `inactive_message` | Says the guitar has been sold |
| `billing_address_collection` | `required` |
| `shipping_address_collection[allowed_countries][]` | `US` for the test; Tom to decide |
| `phone_number_collection[enabled]` | `true` |
| `after_completion[type]` | `redirect` |
| `after_completion[redirect][url]` | `https://www.durrantguitars.com/thank-you` |

- It would use the Stripe CLI's own login, so no Stripe keys go in the repo (which is public) or in Vercel. Live links need the CLI to have live access.
- The CLI prints extra lines to stderr, so read only stdout as JSON.
- The catch is that Tom needs Garret for each link. Letting Tom do it alone would mean running this on the server with a Stripe key.

### Mark guitars as sold automatically
Today Tom changes the status by hand. The one-payment limit in Stripe already prevents double sales, so the only gap is a Buy Now button that leads to a closed link until Tom updates it.

To automate it, Stripe would call a small server function after each payment, which would check Stripe's signature and commit `status: sold` to GitHub. The guitar's ID is already sent to Stripe as `client_reference_id`. It needs a Stripe webhook secret and a GitHub token in Vercel. Worth it only if sales pick up.

### Deposits on the site
Custom builds need a conversation before any money changes hands, so Tom sends a Stripe Invoice after agreeing on the details. If that becomes a chore, a single reusable Payment Link for a fixed deposit could go on the custom build page. No database needed.

### Build tracker for customers
A page where a customer follows their build: status, updates and progress photos.

- Add a `builds` collection in Keystatic: customer name, build status, payment status, dated updates, photos.
- Give each build an unguessable address, such as `/tracker/swindler-928x7k`, marked so search engines skip it.
- **The GitHub repo is public**, so anything in that collection can be read by anyone. Make the repo private first, or keep customer names and payment details out of it. Going private may affect whether Vercel's Hobby plan publishes Tom's edits.
