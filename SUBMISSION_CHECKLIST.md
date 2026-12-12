# Final Credex submission checklist

The source brief requires a public GitHub repository, a live deployment, all root deliverable files, 8+ automated tests, CI, 3 screenshots, a demo video, 3 real customer conversations, commits on at least 5 distinct calendar days, and a completed Google Form. Use the original assignment PDF as the authority.

## Must be completed by the candidate

- [ ] Install dependencies and run lint, type-check, tests, and production build.
- [ ] Review every current model ID and price against the linked official source; remove deprecated/preview models if not appropriate.
- [ ] Validate task-specific model quality with a small evaluation set and document results.
- [ ] Complete all six BUILD_LOG entries with actual hours and shipped work.
- [ ] Complete all RETRO answers with actual debugging and tool-use details.
- [ ] Conduct and document three genuine 10–15 minute customer conversations, with consent for quotes.
- [ ] Capture three genuine screenshots from the deployed app.
- [ ] Record a demo video and add its URL to README.md.
- [ ] Create a public GitHub repository and push commits across at least five separate days.
- [ ] Deploy to Vercel/Netlify/Cloudflare/Render and verify the URL works without login.
- [ ] Configure Supabase, run `supabase/schema.sql`, configure Resend and OpenAI only if used.
- [ ] Verify the public report URL and its Open Graph/Twitter preview using a social preview debugger.
- [ ] Run Lighthouse on mobile and reach Performance ≥85, Accessibility ≥90, Best Practices ≥90.
- [ ] Submit the form before 17 December 2026, 11:59 PM IST.

## Known implementation gaps to resolve

- Confirm current prices and model availability immediately before submission; some listed models may be deprecated or preview-only.
- Add a measured task-specific benchmark/evaluation dataset and use it to justify model tiers.
- Verify cache thresholds, TTL, storage/write fees, and batch rules for every provider before counting savings.
- Replace the in-memory IP limiter with shared Redis/Upstash or a production edge/WAF rule.
- Confirm the Supabase daily budget reservation is deployed and provider-side spending caps are configured.
- Verify public share metadata and OG image rendering on the deployed URL.
