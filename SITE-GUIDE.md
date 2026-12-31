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
| **Catalog Models** | The model lineup: Grifter, Racketeer, Con Artist, etc. |
| **Gallery** | Featured past builds |
| **Workshop Photos** | The photo grid at the bottom of the Gallery page |
| **Testimonials** | Customer quotes on the home page |
| **Blog Posts** | The blog (its menu link is currently hidden) |
| **Navigation Links** | The menu at the top of the site |

Ask Garret to change these: build tier prices and what each tier includes, the text on the Home, About and Contact pages, and the custom build form.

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

## Selling with Stripe

### One time: set up your account

1. Create an account at [stripe.com](https://stripe.com) and finish the business and bank details. Stripe can't pay you until that's done.
2. Turn on email notifications for successful payments in your Stripe settings, so you know when something sells.

### For each guitar: make a payment link

1. In Stripe, make sure you're in your **live** account, not a sandbox or test mode.
2. Go to [Payment Links](https://dashboard.stripe.com/payment-links) and create a new one.
3. Add a product with the guitar's exact name and **the same price as on the site**. The two aren't connected, so if you change one, change the other.
4. Set these options:
   - **Limit the number of payments: 1.** This stops two people buying the same guitar.
   - **Collect shipping addresses**, and choose the countries you ship to.
   - **Require a phone number.**
   - **After payment:** redirect to `https://www.durrantguitars.com/thank-you`
5. Copy the link. It should start with `https://buy.stripe.com/`. If it contains `test_`, it's a test link and the site ignores it.
6. In Keystatic, paste it into the guitar's **Stripe Payment Link** field and save.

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
