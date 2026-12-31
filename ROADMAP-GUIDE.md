# Roadmap

What's left to do, and notes on the bigger ideas. How things work today is in [README.md](README.md) and [SITE-GUIDE.md](SITE-GUIDE.md).

## To do

### Stripe
The site side is done: guitar pages, Buy Now, and a thank-you page. Steps are in [SITE-GUIDE.md](SITE-GUIDE.md#selling-with-stripe).

- [ ] Tom: finish setting up the Stripe account
- [ ] Tom: write refund and shipping policies, then add a page for them (Stripe recommends publishing both)
- [ ] Tom: ask an accountant about sales tax
- [ ] Do one real purchase from start to finish, then refund it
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
