# Architecture

## System diagram

```mermaid
flowchart TD
  U[Visitor] --> UI[Next.js workload form]
  UI --> LS[localStorage draft persistence]
  U -->|optional natural language| API[POST /api/intake]
  API --> RL[IP rate limit + length guard]
  RL --> LLM[OpenAI structured extraction]
  LLM --> Z[Zod schema validation]
  Z --> UI
  UI --> CE[Deterministic TypeScript cost engine]
  CE --> R[Results: totals, options, levers]
  R --> RP[POST /api/reports]
  RP --> DB[(Supabase Postgres)]
  R --> LC[Optional email lead form]
  LC --> DB
  LC --> MAIL[Resend transactional email]
  R --> SHARE[Public report URL]
  SHARE --> DB
```

## Data flow

1. User enters one or more workload lines manually or provides plain English.
2. Optional `/api/intake` accepts at most 5,000 characters, applies an IP request limit, sends a strict extraction prompt to the server-side LLM, and validates the structured response with Zod.
3. Extracted values are shown in editable controls. The user must press Calculate; no cost is calculated from unreviewed AI output.
4. `calculateReport()` loads static, dated model prices and applies deterministic calculations. The model replacement is selected before cache/batch/routing levers; commitment is last.
5. `/api/reports` validates the same schema and stores a report in Supabase if configured. Public report JSON excludes lead information.
6. Optional email capture writes to a separate `leads` table and sends a link through Resend when configured.

## Stack rationale

Next.js App Router and TypeScript keep the UI and server endpoints in one repository. Zod provides runtime validation at untrusted API boundaries. Supabase Postgres stores reports and leads. Resend handles transactional email. Vitest covers arithmetic and input validation. Recharts is included as a dependency for future chart expansion; current savings visualization is deliberately lightweight CSS to avoid adding client weight.

## Cost and latency bounds

- AI intake is optional; manual entry always works.
- Request body and natural-language text have explicit size limits.
- Intake has a low per-IP in-memory request limit, a 12-second client timeout, and zero SDK retries.
- The configured `DAILY_AI_SPEND_CAP_USD` is a deployment policy placeholder, not a global accounting meter. Enforce the actual $5/day maximum with provider project budgets and/or a shared usage ledger before public launch. If the cap is reached, disable AI intake and show the manual form.
- No LLM call is made by the cost engine.

## Scaling to 10,000 reports/day

Move rate limits to shared Redis, add database indexes and retention policies, queue email delivery, cache static pricing data, use database connection pooling, and monitor API latency/error rates. Add a pricing ingestion/review pipeline with human approval before updating the catalogue. Add abuse detection and idempotency keys for report creation.
