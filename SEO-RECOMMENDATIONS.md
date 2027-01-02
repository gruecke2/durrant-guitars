# Getting Found on Google

What to do next so more people find the site. The behind-the-scenes work is done (see [the end](#already-done)). Everything here needs Tom's facts, Tom's words, or a login, so nothing below has been changed on the site.

Each item says who it's for. Work from the top: the early ones matter most.

## Do these first

### 1. Fix the guitar listings (Tom)

Google now reads each guitar's name, price, photos and availability directly. Three of the entries in **Available Inventory** look unfinished or wrong:

| Guitar | What to check |
|---|---|
| **Jerry** | No photos or specs, and the whole description is "This guitar kicks ass." It's marked available at $7,000. If it's real, add photos, because Google's product results need one. If it was a test, delete it |
| **Con Artist #045 — Rose Top** | The description ends with "Edittttting." The specs say "Gold Top", but the guitar in the photos is pink |
| **Racketeer - Black Beauty with Gold Hardware** | The specs say "Aged Daphne Blue Nitro", but the guitar in the photos is black |

### 2. Confirm the workshop location (Tom)

The Contact page says **Salt Lake City, UT, visits by appointment only**. Is that right, and is it OK to promote? Everything under [Local search](#local-search) depends on it.

### 3. Turn on Google Search Console (Garret, 15 minutes)

It's free, and it's the only way to see which searches bring people in.

1. Add `durrantguitars.com` as a **Domain** property in [Search Console](https://search.google.com/search-console). It gives you a TXT record to add in Squarespace, where the DNS lives.
2. Under **Sitemaps**, submit `https://www.durrantguitars.com/sitemap-index.xml`.
3. Use **URL Inspection** on the home page, `/catalog/` and `/available/`, and request indexing for each.
4. Do the same in [Bing Webmaster Tools](https://www.bing.com/webmasters). It can import everything from Search Console.

### 4. Make the `www` redirect permanent (Garret, 2 minutes)

`durrantguitars.com` does send people to `www.durrantguitars.com`, but with a **307**, which means "temporary". Checked January 1, 2027. A permanent redirect tells Google more clearly that `www` is the real address.

In Vercel, go to **Settings → Domains**, edit `durrantguitars.com`, and change the redirect to **308 Permanent** (301 works too). Then check it:

```bash
curl -sI https://durrantguitars.com | head -n 1
```

## Words on the site

Tom's voice is the best thing about this site, and none of this is about toning it down. The problem is that Google can't tell from a joke what's for sale. The fix is to **keep the joke and add a plain sentence next to it**.

### Home page (Tom)

The big headline is "Precision, With Personality", and nothing near it says "guitar". Pick one:

- Add a small line above the headline, such as "Handcrafted custom electric guitars". This is the easiest, and the headline stays.
- Work it into the line below: "Custom electric guitars, authentic to you. What else even matters?"

The home page is also short on the story. Two or three sentences from the About page would help: the 1971 Guild bass, or modding Craigslist guitars until they rivaled the name brands.

### Model pages (Tom)

This is the biggest gap. Each model page has one or two sentences, so there's little for Google to match a search to. For each model, aim for 150 to 300 words answering:

- What is it, in plain words? Body shape, and who it's for.
- What's different from the classic it's based on? The Grifter's output jack is a great example. Say what's there instead.
- What does it sound and feel like? Which pickups, neck shape and scale length do people usually pick?
- What woods and hardware do you normally use, and why?
- Who plays one?

Two related things to check:

- Each model already has **specs** in Keystatic, but they don't show on the site. If Tom confirms they're right, Garret can turn them on.
- The Charlatan is semi-hollow, but its Tier 1 list says "Solid body". This is on the [roadmap](ROADMAP-GUIDE.md) too.

### About page (Tom)

This one's in good shape. It could use:

- Roughly how many guitars Tom has built, and since when
- How a build goes, from first message to delivery
- Photos of Tom actually building. The current ones are studio portraits

### Questions people ask before ordering (Tom)

A short FAQ on the custom build page would help buyers and catch searches like "how much does a custom guitar cost". Tom needs to answer these:

1. How long does a build take?
2. How much is the deposit, and when is the rest due?
3. Do you ship? Where, and who pays?
4. What if I don't like it?
5. Is there a warranty?
6. Can I change my mind partway through?
7. Can you build a shape that isn't on the site? Basses? Left-handed?
8. Do you do repairs or setups?

Garret can add `FAQPage` data to go with it. Google stopped showing FAQ dropdowns for most sites in 2023, so the value is in the answers themselves.

### Searches to aim for

These are educated guesses. Check them against Search Console after a month or two of data.

| Kind of search | Examples | Best page |
|---|---|---|
| What we make | handcrafted custom electric guitars, custom guitar builder, boutique electric guitars | Home |
| By shape | custom offset guitar, custom tele style guitar, custom semi-hollow guitar, custom single cut guitar | Each model |
| Ready to buy | handmade electric guitar for sale, boutique guitar for sale | Available |
| Starting a build | commission a custom guitar, custom guitar cost, custom guitar quote | Custom Build |
| Nearby | Salt Lake City guitar builder, Utah luthier, custom guitars Utah | Contact, About, Google listing |
| Unusual builds | custom double neck guitar, custom bass builder | Gallery, future blog posts |

Use these where they fit naturally, once or twice. Repeating them over and over reads badly and doesn't help.

**About "Tele" and "Strat":** the model pages already say "Tele Style" and "Strat Style", so their new Google titles do too. They're Fender trademarks. "Style" is how builders usually put it, but if Tom would rather not, change each model's **Style** in Keystatic and the titles follow.

### Photos (Tom and Garret)

- Give photos real names before uploading: `grifter-red-flame-front.jpg`, not `IMG_4032.jpg`. Keystatic may rename them, so this helps most on the Workshop Photos.
- Worth adding: a **photo description** box in Keystatic, so Tom can say what each picture shows. Today the site builds descriptions from the guitar's name.
- The picture shown when someone shares the home page is only 757 pixels wide. A landscape photo at least 1200 by 630 would look sharper.

## Local search

Once the location is confirmed:

1. **Google Business Profile (Tom).** Create one at [business.google.com](https://business.google.com). Pick the closest category, such as luthier or guitar maker if offered. If the workshop is at home, list a service area and hide the street address. Google will ask you to verify.
2. **Use exactly the same name everywhere:** the site, Google, Instagram, TikTok. The site mostly says "Durrant Guitars", but the copyright line says "Durrant Custom Guitars". Pick one.
3. **Ask happy customers for Google reviews.** Send the link when you deliver the guitar. Only real customers, and no rewards for it.
4. **Site changes (Garret).** Add the city to `organizationSchema` in `src/lib/seo.ts` and switch it from `Organization` to `LocalBusiness`, with `address` and `areaServed`. It was left out on purpose, and a test checks that it stays out until this is confirmed, so update the test too.
5. **Say it on the page.** One sentence on Home or About, such as "Built by hand in Salt Lake City, Utah."

Don't add star ratings to the site's own testimonials. Google ignores reviews a business publishes about itself, and one of ours is from a guy at Guitar Center who doesn't own a guitar.

## The blog

It's hidden from the menu, so it's now kept out of Google as well. **Turn the Blog link on in Keystatic and both change together.** Wait until there are two or three posts worth reading.

### Before the first post goes live (Tom)

"Building the Blindlove Custom" needs a read-through:

- It calls the guitar a "Grifter-style tele". The Blindlove guitars in our photos have an offset body like the Racketeer.
- It has a "Tone Wood Selection" section, praising the wood for its sound. The About page says tonewood is a myth.
- Are the specific claims right, such as the three coats of gold, the hand-wound pickups and the two tours?

### What to write

One good post every month or two beats four rushed ones.

| Post | Why |
|---|---|
| Build log: the double neck | Unusual, and the photos are great |
| "Tonewood is a myth. Pick your vibewood." | People argue about this constantly, and Tom already has the opinion. It's the post other sites would link to |
| What a custom guitar costs, and why | Answers the question every buyer has, and the tiers are already written |
| Bolt-on, set neck or neck-through? | Explains the tiers and links straight to them |
| Build log: the next customer guitar | Take photos as you go, one at each stage |

For each post: a plain title that says what it is, a one or two sentence excerpt (Google shows it, so aim for 140 to 160 characters), at least five photos, and a link to the matching model.

**For Garret:** posts fade in once 15% of the post is on screen. On a phone, a very long post may never get there and would stay invisible. Fix that before publishing long ones.

## Getting other sites to link here

Links from real music sites count for a lot. In rough order of effort:

- [ ] Put `https://www.durrantguitars.com` in the Instagram and TikTok bios
- [ ] Ask Blindlove, and other customers who play live, to link to the site from theirs
- [ ] Ask local shops, studios and venues Tom knows for a mention
- [ ] Post build threads on forums such as The Gear Page, TDPRI, OffsetGuitars and TalkBass. Join in first, and check each one's rules for sellers
- [ ] Put a few finished guitars on Reverb, linking back if its rules allow
- [ ] Pitch the double neck to guitar sites and YouTube channels that feature odd builds
- [ ] Ask Utah State's music department about an alumni feature

Never pay for links. Google penalizes it.

## Technical follow-ups (Garret)

- [ ] After this goes live, test one guitar and one model in the [Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Run [PageSpeed Insights](https://pagespeed.web.dev) on the home page, a model page and the gallery, on mobile. Aim for LCP under 2.5s, CLS under 0.1 and INP under 200ms
- [ ] If fonts turn out to slow the page down, host them on the site instead of loading them from Google
- [ ] Add a 404 page. Broken links currently show Astro's plain gray one, with no way back to the site
- [ ] Once Tom has written shipping and refund policies (on the [roadmap](ROADMAP-GUIDE.md)), add them to the product data. Google shows them next to the price
- [ ] Look at Search Console monthly: which searches show the site, and which pages get seen but not clicked

**About model prices:** Google sees each model as a range, from the lowest tier to the highest. The top number is where the top tier *starts*, not a maximum, so a finished guitar can cost more.

## Already done

- Every page names its official address, so `/about` and `/about/` count as one page
- Every page has its own title and description. Model and guitar pages write theirs from Keystatic, so they stay current
- Google can read the business details, each guitar's price and whether it's sold, each model's price range, and blog posts
- Links shared in texts and on social media show the right title, photo and description
- Photos have real descriptions, and the main photo on the home, model and guitar pages loads first
- Headings are in order on every page
- Model pages link to finished guitars of that model, guitars link back to their model, and the footer links to Custom Build
- The thank-you page and the hidden blog stay out of search results
