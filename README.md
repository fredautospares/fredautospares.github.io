# Fred Auto Spares: website guide

A premium one-page website for **Fred Auto Spares** (genuine used Mercedes-Benz parts), with a Part Finder, a catalogue with an enquiry list, and **Fred AI**, a floating chat assistant. Every enquiry goes to Fred on WhatsApp: **+256 703 995 201**.

## Files
| File | What it is |
|---|---|
| `index.html` | The page and all its text |
| `styles.css` | Design (colours, layout, animations) |
| `app.js` | Part Finder, catalogue, enquiry list, and **the data** (models, categories, parts) |
| `parts-art.js` | The chrome-style part illustrations |
| `fred-ai.js` | Fred AI chat assistant |

## Publish it free (GitHub Pages)
1. Create a GitHub repository, e.g. `fredautospares.github.io` (or any name).
2. Upload all five files (Add file → Upload files) and commit.
3. Settings → Pages → Source: **Deploy from a branch** → `main` / root → Save.
4. After 1–3 minutes the site is live. A custom domain (e.g. fredautospares.com) can be added in the same Pages settings.

## Common edits
- **WhatsApp / phone number:** top of `app.js` (`WHATSAPP`, `PHONE`), plus the `tel:` links and the big number near the bottom of `index.html`.
- **Add or change catalogue parts:** edit the `PARTS` list in `app.js`. Each part has a name, category, description, "fits" chips and search words.
- **Use real photos (recommended):** put photos in a `photos` folder and add `img: "photos/your-photo.jpg"` to a part in `PARTS`. The photo replaces the illustration automatically.
- **Models:** edit `MODELS` in `app.js`.

## Please confirm with Fred before launch
The site avoids promises Fred hasn't made. Check these and adjust wording if needed:
- Delivery: the site says parts can be sent by courier or collected in person, arranged per customer.
- Phone number: the site uses +256 703 995 201. If Fred also has a South African (+27) number for calls, use that for the Call buttons.
- Returns and exchanges: the site says terms are confirmed per part before buying.
- Payment methods: Fred AI mentions EFT, card or cash as "the usual options, confirm with Fred".
- Shop location and opening hours: not shown; customers are asked to check on WhatsApp. Add them to the Contact section if Fred wants them public.

## Brand note
Fred Auto Spares has its own emblem. The site does **not** use the Mercedes-Benz star logo, and the footer states that the business is independent. That keeps it a lawful, honest description of compatible parts.

## Getting found on Google ("Fred auto spare")
The site already includes everything search engines read: `sitemap.xml`, `robots.txt`, a page title and description, a preview image (`og-image.jpg`) and business details for Google (structured data in `index.html` that lists "Fred Auto Spare" as another name).

**The address is set to `https://fredautospares.github.io/`.** If you use a different address, replace it in `index.html` (search for `fredautospares.github.io`), `sitemap.xml` and `robots.txt`.

1. **Publish the site** (see above). Name the GitHub account or repository `fredautospares`, so the address contains the name.
2. **Google Search Console**: go to https://search.google.com/search-console, add the site's address (URL prefix), and verify it with the HTML-tag method: Google gives you a `<meta>` tag to paste into the `<head>` of `index.html`.
3. In Search Console, go to **Sitemaps** and submit `sitemap.xml`. Then use **URL inspection → Request indexing** on the home page.
4. **Google Business Profile** (the most powerful step for name searches): at https://business.google.com, create "Fred Auto Spares", category *Auto parts store*, add the phone number, the website address, opening hours, location (or service area) and real photos of the shop and parts. Google sends a verification step.
5. **Spread the link**: put it on Fred's WhatsApp Business profile, Facebook page, TikTok/Instagram bio, Facebook Marketplace and Gumtree listings, and ask happy customers for Google reviews.
6. Optional but strong: a **custom domain** such as `fredautospares.co.za` or `fredautospares.com`, added under the repository's Settings → Pages.

New sites usually take from a few days to a few weeks to appear on Google.
