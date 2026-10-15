# SEO Audit — V7

## Metadata (implemented in `index.html`)
- `<title>`: "Aditya Totade | Business Analyst, Strategy & Business Systems" — name + role, under 60 chars, matches the format failure conditions warned against avoiding ("looks like a student assignment")
- `<meta name="description">`: present, keyword-relevant, under 160 chars
- `<link rel="canonical">`: present — **currently a placeholder** (`https://aditya-totade-portfolio.vercel.app/`); must be updated to the real live URL once Deployment Protection is off (see `DEPLOYMENT_STATUS_V7.md`)
- Open Graph (`og:type`, `og:title`, `og:description`, `og:url`, `og:image`, `og:locale`): present
- Twitter Card (`summary_large_image`, title, description, image): present
- Favicon: present (inline SVG data URI — no external file needed, loads instantly)

## Structured data
- JSON-LD `Person` schema implemented: name, jobTitle, description, email, telephone, address (city/country only — no street address, per privacy rules), alumniOf (both institutions), sameAs (LinkedIn), knowsAbout (8 relevant skill areas)
- Conservative by design: no fabricated `worksFor` (no current employer to claim), no fabricated `award` entries, no invented organizational affiliations

## Sitemap & crawlability
- `robots.txt`: present, allows all crawlers, points to `sitemap.xml`
- `sitemap.xml`: present, single-URL (the site is a single page with anchor sections — no separate URLs to list)
- Both files currently reference the same placeholder URL as canonical — update together once the real URL is confirmed

## Accessibility
- Skip-to-content link (`.skip-link`), visually hidden until focused
- `aria-label`, `aria-expanded`, `aria-controls` on the mobile nav toggle and the "More Work" button
- `role="group"` + `aria-label` on the audience-pathway button group
- Visible `:focus-visible` outline on all links/buttons (not suppressed)
- Semantic landmarks: `<nav>`, `<main id="main">`, `<header>`, `<footer>`, heading hierarchy (h1 → h2 → h3, no skipped levels)
- All external links (LinkedIn) carry `rel="noopener noreferrer"`
- No images requiring alt text currently exist on the page (favicon is inline SVG, decorative only) — if a headshot or social-preview image is added later, alt text must be added at that point

## Performance
- Zero JS/CSS dependencies beyond two Google Fonts (`Fraunces`, `Inter`) — no framework, no animation library, no icon font
- `preconnect` hints for `fonts.googleapis.com` and `fonts.gstatic.com` to reduce font-load latency
- Vanilla JS (`script.js`, ~2KB uncompressed) — no render-blocking third-party scripts
- No layout-shift risk identified: fonts use `display=swap`, no images without reserved dimensions, no late-loading content above the fold
- Total page weight (HTML+CSS+JS, excluding fonts): well under 50KB — fast on any connection

## Search appearance (once live)
- Title + description above will render as the Google search snippet
- OG/Twitter tags will render correctly when shared on LinkedIn, WhatsApp, etc. — **except** `og:image`/`twitter:image` currently point to `assets/social-preview.png`, which does not yet exist. Either create a 1200×630px social preview image (matching the portfolio's visual system) or remove those two image tags until one exists, to avoid a broken preview thumbnail when the link is shared.

## Remaining actions after public deployment
1. Update canonical/OG/JSON-LD URLs from placeholder to the real live domain (`DEPLOYMENT_STATUS_V7.md` has the exact fields).
2. Create and upload `assets/social-preview.png`, or remove the `og:image`/`twitter:image` tags.
3. Submit to Google Search Console (see `SEARCH_VISIBILITY_SETUP.md`).
4. Re-run a console/link/mobile check against the *live* URL, not just the local build, since this audit's functional testing was all done locally (the live URL wasn't publicly reachable during this pass — see `DEPLOYMENT_STATUS_V7.md`).
