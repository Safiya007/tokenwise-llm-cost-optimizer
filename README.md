# TokenWise — LLM Cost Optimizer

TokenWise is a free cost-audit prototype for engineers and founders who want to understand their monthly LLM API spend. It compares a workload against a curated multi-provider model catalogue and estimates savings from model selection, prompt caching, batch pricing, routing, and an explicitly assumed Meterline commitment discount.

**Live demo:** https://tokenwise-axpaqi4xr-safiya007s-projects.vercel.app/
**Demo video:** Add your recorded demo URL here.  
## Screenshots

### Homepage
![TokenWise Homepage](docs/screenshots/homepage.png)

### Cost Calculator
![TokenWise Calculator](docs/screenshots/calculator.png)

### Generated Report
![TokenWise Report](docs/screenshots/report.png)

## Quick start

Requirements: Node.js 20+, npm, and a Supabase project for persistent reports/leads. AI intake and email are optional integrations.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. The manual calculator works without API keys. To enable AI intake, set `OPENAI_API_KEY` on the server. To enable persistence, create the tables using `supabase/schema.sql`, then set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. To send report emails, configure `RESEND_API_KEY` and a verified `EMAIL_FROM` domain.

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `OPENAI_API_KEY` | No | Server-only plain-English intake |
| `OPENAI_MODEL` | No | Intake model; defaults to `gpt-4.1-mini` |
| `NEXT_PUBLIC_SUPABASE_URL` | For persistence | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | For persistence | Server-only service role key; never expose it to the browser |
| `RESEND_API_KEY` | For email | Transactional email delivery |
| `EMAIL_FROM` | For email | Verified sender identity |
| `NEXT_PUBLIC_APP_URL` | Deployment | Public app URL |
| `DAILY_AI_SPEND_CAP_USD` | Recommended | Daily DB reservation cap; defaults to $5 |

## Decisions

1. **Next.js + TypeScript:** one typed application for the UI and server endpoints; reduces integration overhead for a six-day build.
2. **Deterministic cost engine:** model prices and user inputs drive all calculations. The LLM only extracts structured inputs; it never recommends models or computes savings.
3. **Manual-first fallback:** the calculator works without an AI key, and AI extraction is optional. Users can inspect and edit extracted values before calculating.
4. **Sequential levers:** choose the replacement model first, then apply supported cache/batch pricing to that model, then an assumed routing split, and finally the illustrative 20% commitment discount. This avoids adding caching savings from a model that has already been replaced.
5. **No login before value:** users see the calculation before optional email capture. Supabase is server-side only; public report payloads contain workload and savings data, not lead email/company details.

## Product limitations to disclose

- Pricing data is a dated snapshot and must be rechecked against each linked official page before launch. DeepSeek values use off-peak rates; its peak rates differ. The Groq catalogue includes a preview-tier Qwen model; verify its availability before production recommendations.
- Model tiers are heuristic starting points, not guarantees. This prototype does not run task-specific benchmark evaluations. Users must validate representative prompts before production migration.
- Prompt-cache storage fees, minimum cacheable token thresholds, cache TTL, and provider-specific eligibility are not fully modelled. A provider without verified cache pricing receives no cache savings.
- In-memory rate limiting is a local/demo fallback. Use a shared Redis/Upstash limiter or platform WAF in production. Configure provider-side API spend limits; application code alone cannot enforce a true daily dollar cap across multiple instances.
- The report API stores reports when Supabase is configured. Configure a production OG metadata route and verify social previews after deployment. The included `/api/og` endpoint generates an image but does not yet wire a report-specific OG image into each public report's metadata.
- Routing assumes 20% of traffic is easy enough for a small model; this is a scenario assumption, not measured traffic classification.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm test
npm run build
```

## Deploy

Import the repository into Vercel, set the environment variables above, run the Supabase SQL, and deploy. Keep service-role and AI keys in server environment variables only. Verify the production URL, report persistence, email delivery, Lighthouse mobile scores, and social preview before submitting.

## Sources

Official price references and checked date are recorded in `PRICING_SOURCES.md`. Quality-tier assumptions and their references are in `MODEL_TIERS.md`.
