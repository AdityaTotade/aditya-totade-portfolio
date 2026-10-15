# Portfolio Sample Index — V8
**Base URL:** `https://aditya-totade-portfolio-adityatotade-3760s-projects.vercel.app` — **not yet publicly reachable** (Vercel Deployment Protection still on, see `DEPLOYMENT_STATUS_V8.md`). URLs below are correct and ready to use the moment protection is lifted.

**Purpose:** so the right proof gets sent to the right prospect/recruiter/client — never the whole portfolio by default. Never more than 1–2 samples per conversation.

## Routing by role/opportunity type (primary lookup — use this first)
| Role / prospect type | Portfolio URL | Primary sample | Secondary sample |
|---|---|---|---|
| Strategy / Consulting (e.g. Praxis Global Alliance) | `?audience=strategy` | China+1 | Gatorade GTM |
| Business Analyst (general) | `?audience=ba` | DHL | ARK Meditech |
| Operations Analyst / Transformation | `?audience=ba` | DHL | India Logistics |
| Business Systems / CRM client prospect | `?audience=systems` | ARK Meditech | DHL |
| AI Strategy / AI Operations | `?audience=systems` | Explainable AI | ARK Meditech |
| FMCG / consumer / market research | `?audience=strategy` | Gatorade GTM | China+1 |
| Local/SME business prospect (salon, clinic, wellness) | full URL, no query param — the blueprint sits in "More Work" for every audience | Local Business Digital Operating System | — |

`?audience=` accepts `ba`, `strategy`, or `systems` — each auto-selects the matching pathway button and scrolls to Selected Work on page load. Omit the parameter for the default (unfiltered) view.

## Routing by conversation topic (secondary lookup)
| If the conversation is about... | Send this sample |
|---|---|
| Process improvement, SOPs, operations efficiency, UAT | DHL Express India |
| Supply chain / manufacturing-location strategy | China+1 |
| India logistics costs, infrastructure, GDP-share research | India Logistics |
| Product/UX research, empathy interviews, systems design | Sportify / Young Athletes App |
| Luxury/retail sector fluency, brand benchmarking | Luxury Sector Benchmarking |
| Hackathon/technical ML proof | AI Calamity Detection |
| Commercial storytelling, sales narrative, brand positioning | Nitro Knight |
| ESG research, sustainability, governance research (never assurance/audit) | KPMG ESG cert + Research & Thinking section |

**Rule, unchanged:** the full portfolio link goes out only when a recruiter/prospect asks for "examples" or "your work," a proposal platform has a portfolio-URL field, or a hiring manager explicitly wants project evidence — and only once the URL is confirmed live (check `DEPLOYMENT_STATUS_V8.md` first).
