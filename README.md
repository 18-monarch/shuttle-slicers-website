# Shuttle Slicers — Official Website

A modern institutional, information-first website for Shuttle Slicers. The site is a static information and publishing experience rather than an interactive sports platform: there is no login, dashboard, database, booking engine or complex client-side interaction.

## Technology

- Semantic HTML5 pages generated at build time
- Responsive, system-font CSS with small vanilla JavaScript enhancements for mobile navigation and resilient image fallbacks
- Node.js 20+ static-site generator using built-in modules only
- Vercel static hosting with Git-connected deployments

The pages are pre-rendered and crawlable. Tournament content is maintained in one JSON file, and the output can be deployed as static files. No client framework, database or remote font dependency is required.

## Run locally

```bash
npm run build
npm run preview
```

Open `http://localhost:4321`.

Or run a development server that rebuilds first:

```bash
npm run build
npm run dev
```

## Deploy to Vercel

The project includes `vercel.json`.

- Build command: `npm run build`
- Output directory: `dist`
- Node version: 22

Connect `18-monarch/shuttle-slicers-website` to Vercel. Each push to `main` triggers a production deployment; pull requests and other branches receive previews.

## Pages

- `/` — Home, official brand introduction, next tournament, player network and community media
- `/tournaments/` — Upcoming and completed tournaments
- `/tournaments/:slug/` — Dedicated tournament information, poster/resource link, categories, entry fees, venue, registration and result status
- `/events/` — Past-event archive
- `/results/` — Verified results and result-sheet coverage
- `/about/` — About Shuttle Slicers
- `/contact/` — Official contact information
- `/404.html` — Not-found page

## Updating event information

All event content lives in `content/events.json`. Each object becomes an individual tournament page and appears in upcoming or past listings based on `endDate`. Standalone public scoreboard snapshots that cannot safely be assigned to an existing event record live in `content/results.json`.

To add an event, duplicate an object and provide a unique `slug`, title, sport, dates, venue, summary and a public image URL. Add categories, fees, registration links, prize pool, poster/resource link and contact information only when they are confirmed.

Event image fields:

- `image`: public HTTPS image URL
- `imageAlt`: accessible description
- `imageFit`: use `contain` for event posters and `cover` for photographs
- `posterUrl`: original poster or event resource link
- `sources`: public event listing/source links

## Publishing official results

Do not invent or infer winners. When the organiser supplies an approved result sheet, add `resultsPublished: true` and a `results` array to that event, for example:

```json
{
  "resultsPublished": true,
  "results": [
    {
      "category": "Men's Singles",
      "winner": "Winner name",
      "runnerUp": "Runner-up name",
      "third": "Third-place name"
    }
  ],
  "resultSheetUrl": "https://example.com/approved-result-sheet.pdf"
}
```

The standings will then appear on `/results/` and the matching tournament page. Only use names, scores and rankings confirmed by the organisers. Public scorecard images that identify a separate event should be recorded in `content/results.json` with their original image URL, date label, source listing and only the placements that are legible in the original graphic.

## Brand and media assets

- `public/assets/shuttle-slicers-logo.webp` — the official circular Shuttle Slicers logo extracted from the screenshot supplied by the organisation. It is used in the header, homepage photo caption, footer and social artwork.
- `public/favicon.svg` — favicon derived from the same official logo.
- `content/results.json` — verified public scoreboard snapshots, separate from full category-wise event result sheets.
- `public/assets/og-cover.svg` — social sharing image using the real logo and the organisation's "Your game. Your people." line.
- Community photographs and event artwork use public media URLs from Shuttle Slicers' AllEvents and FastTicket event listings and the MY Bharat event resource. These images are hosted by their respective source platforms; replace the URLs with locally hosted approved originals when the organisation provides them.
- The official Instagram profile is linked for announcements, photos and Reels. A specific public Reel URL was not available to verify, so no video embed has been fabricated.

The screenshot-provided logo is raster artwork, not a vector master. When an original high-resolution SVG/PNG/AI export is supplied, replace `shuttle-slicers-logo.png` and regenerate the favicon and social cover without changing the page layouts.

## Project structure

```text
content/events.json                  Tournament and archive source data
public/assets/site.css               Responsive light design system
public/assets/site.js                Minimal navigation enhancement
public/assets/shuttle-slicers-logo.png Official circular logo
public/assets/og-cover.png           Social preview image
public/favicon.png                   Browser icon
build.mjs                             Static page generator
 dev.mjs                              Local preview server
netlify.toml                          Netlify build and hosting configuration
dist/                                 Generated deployment site
```

## Quality and content notes

- The site is static and does not require database credentials or environment variables.
- The public archive is a verified starting list, not a claim that all Shuttle Slicers events are represented.
- The Results page includes one public November 2025 table-tennis scoreboard graphic and its three legible podium entries. This is labelled as a public scoreboard snapshot, not a full category-wise results sheet.
- Remaining category-wise winners and scores are not added until an official result record is supplied.
- External poster and photo URLs depend on their original hosts remaining available.

## Media reliability and public proof points

Remote public event photos and posters include a local `data-fallback` artwork. If a third-party image URL becomes unavailable, `public/assets/site.js` swaps in a bundled Shuttle Slicers branded SVG instead of leaving a broken image. The Table Tennis Tournament 5.0 event artwork and November 2025 scoreboard summary are bundled locally.

The homepage includes a proof-of-work section with attributed event milestones from Shuttle Slicers' public update. The About page contains a distinct website/digital experience credit for Mohit Chaudhari, linking to his public professional profile. This credit does not assign an unverified organisational title.

See `BRAND-GUIDE.md` and `CONTENT-VERIFICATION.md` for the institutional visual direction, brand safeguards, data provenance and source links.

## Latest update

This package includes branded local fallbacks for remote images, an updated official-logo crop from the organisation-supplied screenshot, refreshed social preview artwork, attributed organisation proof points, and a personal website-project/digital-experience credit for Mohit Chaudhari. Refer to `DEPLOYMENT.md` for GitHub + Vercel deployment details.


## Visual identity and public-information principles

The site uses a restrained navy, white and muted-gold system with a responsive masthead, clear page hierarchy and structured event records. It is an independent sports-community website, not a government portal or public authority. Government emblems, state seals and unverified endorsement language are not used. The current stack stays intentionally lean: pre-rendered HTML, CSS, system fonts and minimal vanilla JavaScript.

## Signature accent colour

The visual system preserves institutional navy, white and muted gold, with one unexpected electric-lime accent: `#C8EF55`. Lime is used as a deliberate high-contrast surface for the homepage headline, primary actions, selected proof points, active navigation markers and first-place result emphasis. Use deep navy `#102D4F` text on lime surfaces; pale lime `#F1F8D8` is reserved for quiet supporting backgrounds. Do not use lime as small text on white, recolour the supplied logo, or introduce unrelated accent colours.

The homepage composition pairs oversized editorial typography with a verified Shuttle Slicers community photograph, the organisation logo as a compact brand signature, and a compact sports rail. The same navy/lime visual language carries through tournament, event, results and organisation pages while factual status colours remain separate.

