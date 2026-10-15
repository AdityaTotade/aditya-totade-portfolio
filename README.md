# Aditya Totade — Portfolio Site

A static, dependency-free portfolio (HTML/CSS/vanilla JS only — no framework, no backend, no build step).

## How to open locally
Double-click `index.html`, or right-click → Open With → your browser. Works fully offline.
(To test with working relative paths from a terminal instead: `cd` into this folder and run `python -m http.server 8000`, then open `http://localhost:8000`.)

## Files
- `index.html` — the whole page: content, styles (in `<style>`, colour tokens on `:root`) and script. Since 2026-10-14 this is the "v2-1 converter" design from `../26_PORTFOLIO_REDESIGN/iterations/v2-1-converter/`, plus the share-preview, canonical, favicon and structured-data tags.
- `assets/social-preview.png` — the link-preview image (still from the previous design).
- `assets/Aditya_Totade_Resume.pdf` — résumé file; the current page does not link to it.
- Work visuals (v14, 2026-10-15): `ark-as-is/ark-to-be`, `dhl-as-is/dhl-to-be` (process diagrams, `.webp` + `.jpg`), `gluck-story` (AI-assisted campaign visual) and `field-design.svg` (proposed design, not deployed). They appear in the Work cards and as before/after figures in each case study. `dhl-to-be` is cropped so the internal source-note footer does not show.
- `styles.css`, `script.js` — left over from the previous design and no longer used. The previous page is kept in `../26_PORTFOLIO_REDESIGN/previous-live-site-v8/`.

## Booking form (v12)
All "Book" buttons jump to `#book`. Step 1 is the site's own form (name, email, phone, company, service, notes). Step 2 embeds Calendly (`https://calendly.com/totadevaishali/30min`) with the details pre-filled; Calendly emails both sides and adds the event to the connected Google Calendar. The page listens for Calendly's `calendly.event_scheduled` message to show "Booked." The CSP allows frames from `https://calendly.com` only. `booking-backend/` (Apps Script) is no longer used.

## Updating content
Edit the sections of `index.html` directly (`#services`, `#work`, `#approach`, `#about`, `#contact`). Follow `../26_PORTFOLIO_REDESIGN/research/` for look and wording. All "book a call" buttons share one `mailto:` link, marked `TODO`, to swap for a Zoho Bookings or Calendly link.

## Every claim on this site is evidence-gated
Content here is sourced only from the current résumé (`02_RESUMES/Aditya_Totade_Business_Systems_AI_Resume_v4`) and `01_PROFILE/EVIDENCE_REGISTRY.csv`. Before adding a new claim, check it against `02_RESUMES/RESUME_MASTER_RULES.md` and `01_PROFILE/ZOHO_ATTRIBUTION_REVIEW.md` — in particular: never alter a date, describe ARK Meditech's Zoho One modules only at their documented status, always keep "projected" on the Gatorade trial-lift figure, and always keep the "self-directed/academic, not client-commissioned" label on the research case studies.

## Contact links
"Let's Discuss a Project" and the footer email button use `mailto:aditya.totade@gmail.com`. The phone button uses `tel:+919969384138`. Both work without any backend — the visitor's own mail/phone app handles them.

## Deployment
Live at **https://aditya-totade-portfolio.vercel.app** (Vercel project `aditya-totade-portfolio`, deployed 2026-10-14). Deploy with `python tools/stage_deploy.py <new folder>`, then `vercel deploy --prod --yes --non-interactive` from that folder. The tool publishes only the public files (`.md` notes, logs, `booking-backend/` and `tools/` stay private) and writes `vercel.json` security headers whose CSP pins each inline script by hash, so always re-stage after editing `index.html`. Each deploy replaces the entire site.

## Analytics (privacy-conscious recommendation, not yet installed)
No analytics are installed on this site — nothing is tracking visits right now. If you want to see portfolio visits, referrers, case-study clicks, résumé downloads, and outbound clicks (contact/LinkedIn) without invasive tracking, **Vercel Web Analytics** is the natural fit since the site is already on Vercel: it's cookie-free, cookie-consent-banner-free under most privacy regimes, and adds with a single script tag once enabled in the Vercel dashboard (Project → Analytics → Enable). It has a free tier with a monthly event cap. This is a recommendation only — nothing is tracking visitors until you explicitly turn it on.
