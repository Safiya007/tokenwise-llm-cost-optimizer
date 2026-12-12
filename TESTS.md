# Automated tests

Run with `npm test`.

| File | Coverage |
|---|---|
| `tests/cost-engine.test.ts` | current monthly spend arithmetic |
| `tests/cost-engine.test.ts` | recommendation and top-three option bound |
| `tests/cost-engine.test.ts` | caching is applied only after replacement selection |
| `tests/cost-engine.test.ts` | optimized cost cannot be negative |
| `tests/cost-engine.test.ts` | multi-line report aggregation |
| `tests/cost-engine.test.ts` | annual savings equals 12 × monthly savings |
| `tests/cost-engine.test.ts` | commitment discount is explicit |
| `tests/cost-engine.test.ts` | report savings are non-negative |
| `tests/cost-engine.test.ts` | unknown model rejection |
| `tests/validation.test.ts` | valid workload schema acceptance |
| `tests/validation.test.ts` | invalid task rejection |
| `tests/validation.test.ts` | percentage bounds validation |
| `tests/validation.test.ts` | empty workload rejection |

Before submission, run the suite and ensure the CI workflow is green. Add route-level tests for rate limits, report persistence, and lead validation if time permits.
