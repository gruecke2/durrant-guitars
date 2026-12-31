# Durrant Guitars: How to Update Your Site

Hey Tom! Everything here happens in your web browser. Nothing to install.

## Making a change

1. Go to **[www.durrantguitars.com/keystatic](https://www.durrantguitars.com/keystatic)** and click **Log in with GitHub**.
2. Pick what you want to edit on the left, then open an entry (or create a new one).
3. Make your changes and click **Save**.
4. **Wait a few minutes**, then refresh the site. Saving is instant, but the site has to rebuild before the change shows. Keystatic won't tell you when it's done.

If a change breaks something, the old version of the site stays up. Text Garret.

## What you can edit

| Section | What it controls |
|---|---|
| **Available Inventory** | Guitars for sale and recently sold |
| **Catalog Models** | The model lineup: Grifter, Racketeer, Con Artist, etc., and each one's build tiers |
| **Gallery** | Featured past builds |
| **Workshop Photos** | The photo grid at the bottom of the Gallery page |
| **Testimonials** | Customer quotes on the home page |
| **Blog Posts** | The blog (its menu link is currently hidden) |
| **Navigation Links** | The menu at the top of the site |
| **Build Tiers (shared)** | Tiers for "Other / Fully Custom", and for models with none of their own |

Ask Garret to change the text on the Home, About and Contact pages, or the questions on the custom build form.

## Photos

- Use `.jpg` or `.png`. **iPhone `.heic` photos won't show up**, so export them as `.jpg` first.
- The first photo is the main one.
- No photo yet? Save anyway. The site shows "Photo coming soon" until you add one.
- Big photos are fine. The site shrinks them for you.

## Adding a guitar for sale

1. Open **Available Inventory** and create a new entry.
2. Fill in the name, model, price, description and photos. Specs are optional, and empty ones are hidden.
3. Leave **Web address** alone. It's filled in from the name, and it's the end of the guitar's page link: `www.durrantguitars.com/available/your-guitar`. Changing it later breaks links people already have.
4. Save.

Without a Stripe link, the guitar shows an **Inquire** button that opens the contact form with the guitar's name filled in. To show **Buy Now**, add a Stripe link.

## Build tiers and prices

Each model has its own tiers. Open **Catalog Models**, pick the model, and find **Build tiers**. Open a tier to change its:

- **Name.** Type just the name. "Tier 1", "Tier 2" and so on are added from the order, and you can drag tiers to reorder them.
- **Starts at** price. Tier 1's price is also the one shown on the Models page.
- **"Everything in (previous tier), plus:"** Tick this to start the list with that line. It always uses the previous tier's current name.
- **What's included**, one item per line.

Changing one model doesn't change the others. For a price change across the board, edit each model, then **Build Tiers (shared)**.

## Selling with Stripe

### One time: check your account

1. Finish anything Stripe asks for on the [verification page](https://dashboard.stripe.com/account/onboarding), including your bank account. Stripe can't pay you until that's done.
2. Turn on receipts for buyers: [Customer emails](https://dashboard.stripe.com/settings/emails), then **Successful payments**.
3. Turn on email notifications for successful payments in your own Stripe profile, so you know when something sells.

### For each guitar: make a payment link

Stripe moves its buttons around, so your screen may not use these exact words. What matters is that the finished link has every setting in the table.

1. Make sure you're in your **live** account. If you see the word "Sandbox" or "Test", switch out of it.
2. Open [Payment Links](https://dashboard.stripe.com/payment-links) and start a new link. It's also a tab inside Stripe's **Checkout studio**.
3. Add the guitar as a new product, then match these settings:

   | Setting | What to choose |
   |---|---|
   | Product name | The guitar's exact name on the site |
   | Price | **The same price as on the site**, one-time |
   | Limit on the number of payments | **1**, so two people can't buy the same guitar |
   | Customer addresses | Billing and shipping, with the countries you ship to |
   | Phone number | Required |
   | After the payment | Send them to `https://www.durrantguitars.com/thank-you` |

4. Create the link and copy it. It should start with `https://buy.stripe.com/`. If it contains `test_`, it's a practice link and the live site ignores it.
5. In Keystatic, paste it into the guitar's **Stripe Payment Link** field and save.

Can't find a setting? Send Garret a screenshot before you use the link, especially if it's the limit of 1.

**Changing a price later?** The site and Stripe aren't connected. Change it in Keystatic, make a new link at the new price, paste that in, and deactivate the old link in Stripe.

### When a guitar sells

1. Stripe emails you. The payment shows the buyer's details and which guitar it was.
2. In Keystatic, change the guitar's **Status** to **Sold** and save. The Buy Now button goes away.
3. Email the buyer about delivery.

If you sell a guitar in person, mark it **Sold** *and* deactivate its link in Stripe.

### Custom build deposits

Review the request, agree on the details with the customer, then send them a **Stripe Invoice** for the deposit. There's no deposit button on the site.

## Troubleshooting

| Problem | Try this |
|---|---|
| My change isn't showing | Wait five minutes and refresh. Still nothing? Text Garret. |
| A photo says "Photo coming soon" | It's missing, or it's a `.heic`. Upload a `.jpg`. |
| The guitar says Inquire, not Buy Now | The Stripe link is empty or is a test link. |
| I can't log in | Check you're using the GitHub account Garret gave access to. |

*Questions? Text Garret. Garret's probably awake.*
