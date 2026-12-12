# Plain-English intake prompts

## System prompt (implemented in `app/api/intake/route.ts`)

```text
Extract one or more LLM workloads from the user description. Never invent certainty: use reasonable estimates and list every inferred field. Return only schema-conforming JSON. Default provider/model to OpenAI gpt-6.2-sol only if not stated. Requests and tokens must be positive integers; use conservative estimates when absent. Task type must be one of: chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step. Quality must be: must stay frontier, good enough is fine, cheapest that works. Percentages are 0-100.
```

## Output schema

The API uses `IntakeSchema` from `lib/types.ts` and OpenAI structured output. Each workload has provider, model ID, requests/month, input/output tokens per request, task type, quality requirement, repeated-prefix percentage, batchable percentage, and optional inferred-field labels.

## Why this prompt

- It limits the model to extraction; arithmetic and recommendations are deterministic TypeScript.
- It explicitly asks for inferred values to be marked so users can review them.
- A strict Zod schema rejects invalid enums, negative counts, excessive values, and out-of-range percentages.
- The user sees the extracted form and can edit it before calculation.

## Failure behaviour

If the API key is missing, rate limit is reached, input is too long, the model times out, or the structured output is invalid, the API returns an error message and the manual form remains usable. The LLM is not required for the product to function.

## Prompt evolution log

Record actual prompt iterations here after testing. Include a real ambiguous input that failed, the raw failure mode, the change, and the regression test. Do not invent test conversations.
