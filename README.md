# Ramot Getaway

Static website hosted on Cloudflare Pages (project `ramot-getaway`). No production build step.

Production address: **https://ramot-getaway.com/** (also https://ramot-getaway.pages.dev).
Keep canonical/social/JSON-LD URLs, `robots.txt` and `sitemap.xml` aligned with
this address. The previous `ramot-getaway.cohen.network` address redirects
permanently to the new domain.
The contact mailbox remains `ramot-getaway@cohen.network` until separate email-domain setup is completed.

## Automatic publishing

Every push to `main` runs `.github/workflows/deploy.yml`: it runs the tests, copies the
public files into `dist/` and publishes them to the Cloudflare Pages project
`ramot-getaway` with Wrangler. Other branches do not publish. The workflow can also be
started manually from GitHub Actions, selecting `main`.

View deployment logs: https://github.com/avremy/ramot-getaway-site/actions

GitHub Actions uses the repository secrets `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` (account `8ea991d0fcbd043778f4b9ccc78d8465`, not a secret).
Their values are never committed. **If you add a new public file or folder, add it to
the "Prepare public website files" step too**, or it won't be published.

Manual fallback, from the repository root, with both variables set in the environment:

```sh
mkdir -p dist
cp index.html styles.css script.js robots.txt sitemap.xml site.webmanifest \
   favicon.svg apple-touch-icon.png icon-192.png icon-512.png dist/
cp -R images dist/images
npx --yes wrangler@4 pages deploy dist --project-name ramot-getaway --branch main
```

Upload only `dist/`, never the repository root, `.git`, README or `node_modules`.

## Tests

Requires Node.js 20.19+ (or a supported newer Node version).

```sh
npm ci --ignore-scripts
npm test
node --check script.js
git diff --check
```

Tests run the actual page JavaScript in jsdom using Node's built-in test runner. EmailJS is replaced with a **controlled simulation**, including success, rejection, missing SDK and initialization failure; external resources are not loaded and no real form/email requests are sent. These tests do **not** verify email delivery, inbox receipt or live EmailJS template configuration. A host-authorized manual delivery test of both forms is required separately before declaring live delivery verified. The existing EmailJS browser public key and service/template IDs are public integration configuration, not server secrets.

For local visual review, run `python3 -m http.server 8000` and visit `http://localhost:8000`. Do not submit real forms during visual review unless explicitly authorized; block or mock EmailJS for browser QA.

Manual browser checks: Tab/Enter/Space menu operation, Escape focus return, mobile closed menu excluded from tab order, desktop resize, focus outlines, photo modal, responsive layout and inline status announcements.

## Design and SEO

- Fonts: Fraunces (display) and Manrope (body) from Google Fonts. Icons are an inline SVG sprite (Lucide, ISC; brand marks from Simple Icons, CC0), so Font Awesome is no longer loaded.
- Parallax: elements with `data-parallax="<speed>"` move relative to their parent as it crosses the viewport; gallery and hero photos with `data-parallax-img` drift inside their frames; the hero copy (`data-parallax-fade`) lifts and fades. Everything is transform-only, rAF-throttled and switched off under `prefers-reduced-motion`.
- SEO: title/description, canonical, robots, Open Graph/Twitter cards, `LodgingBusiness` + `Suite` + `FAQPage` JSON-LD, a visible FAQ, an image sitemap, favicons and a web manifest. When the street address or map coordinates are confirmed, add them to the JSON-LD `address`/`geo`.
- The gallery shows the five Airbnb listing photos only; the four older photos in `images/` were lower-resolution duplicates of the same shots and are kept on disk but not shown.

## Booking and contact behavior

Both forms show an inline sending status and restore their submit buttons after success or failure. Failed requests retain the guest's entries. The booking fallback is an explicit WhatsApp link containing an encoded draft; the page never opens WhatsApp or sends a WhatsApp message automatically. A successful email request is still not a confirmed reservation. Date validation rejects missing, past and reversed dates; calendar dates are preserved in email parameters and WhatsApp drafts.

Public contact links use the host-confirmed number and email. The Airbnb button opens listing `615293478807650528`. The gallery includes the five photos retrieved from that listing alongside the original site photos. The two host-confirmed testimonials are labelled Guest feedback; selected Airbnb excerpts link to the full listing reviews.

Children's sleeping arrangements, crib availability and occupancy including a crib still require host confirmation. Do not infer beds or relax occupancy rules from the selectors. Current cancellation terms should be checked on the Airbnb listing.
