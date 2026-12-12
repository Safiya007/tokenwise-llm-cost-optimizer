# Model quality tiers

These tiers are **heuristic screening groups**, not claims that one model is universally better. The assignment asks for evidence behind placements. Before launch, attach task-specific eval scores and update this table. We deliberately avoid claiming exact head-to-head superiority where no like-for-like benchmark exists.

| Provider / model | Assigned tier | Task-type rationale | Evidence / placement source | Judgment / caveat |
|---|---|---|---|---|
| GPT-6.2 Astra | Frontier | General reasoning, coding, complex chat | [OpenAI model & pricing documentation](https://developers.openai.com/api/docs/pricing); [HELM](https://crfm.stanford.edu/helm/) | Provider flagship positioning is not a neutral benchmark. |
| GPT-6.2 Sol | Mid | Lower-cost general tasks and tool use | [OpenAI model & pricing documentation](https://developers.openai.com/api/docs/pricing); [HELM](https://crfm.stanford.edu/helm/) | Mid-tier label is a product judgement; validate per task. |
| GPT-6 Luna | Small | High-volume extraction/classification candidate | [OpenAI model & pricing documentation](https://developers.openai.com/api/docs/pricing) | Lowest listed OpenAI tier in this snapshot; validate classification accuracy before routing. |
| Claude Opus 5.5 | Frontier | Long-horizon reasoning and agentic work | [Anthropic pricing/model descriptions](https://platform.claude.com/docs/en/about-claude/pricing); [LMSYS Chatbot Arena](https://arena.ai/leaderboard) | Vendor description + broad leaderboard; not a task-specific guarantee. |
| Claude Sonnet 5.5 | Mid | Balanced quality/cost for coding and general workloads | [Anthropic pricing/model descriptions](https://platform.claude.com/docs/en/about-claude/pricing); [LMSYS Chatbot Arena](https://arena.ai/leaderboard) | Placement should be tested against the user's prompts. |
| Claude Haiku 5.5 | Small | High-volume, latency-sensitive classification/extraction | [Anthropic pricing/model descriptions](https://platform.claude.com/docs/en/about-claude/pricing) | Provider explicitly positions it for high-volume simple workloads. |
| Gemini 2.5 Pro | Frontier | Complex reasoning and coding | [Google model/pricing documentation](https://ai.google.dev/gemini-api/docs/pricing); [HELM](https://crfm.stanford.edu/helm/) | Tier label based on provider description and broad eval coverage. |
| Gemini 2.5 Flash | Mid | General-purpose lower-cost workload | [Google model/pricing documentation](https://ai.google.dev/gemini-api/docs/pricing) | Confirm task-specific quality before routing. |
| Gemini 2.5 Flash-Lite | Small | High-scale, low-cost extraction/classification | [Google model/pricing documentation](https://ai.google.dev/gemini-api/docs/pricing) | Provider describes it as small and cost-effective. |
| Mistral Large 3 | Frontier | General-purpose flagship / multimodal | [Mistral API pricing/model descriptions](https://mistral.ai/pricing/api/); [LMSYS Chatbot Arena](https://arena.ai/leaderboard) | Provider flagship label; compare using local evals. |
| Mistral Medium 3.5 | Mid | Longer-horizon tasks and agentic coding | [Mistral API pricing/model descriptions](https://mistral.ai/pricing/api/) | Product-tier judgement, not direct benchmark equivalence. |
| Mistral Small 4 | Small | Lightweight and cost-sensitive workloads | [Mistral API pricing/model descriptions](https://mistral.ai/pricing/api/) | Provider describes it as lightweight. |
| DeepSeek V4 Pro | Frontier | Complex reasoning and agentic tasks | [DeepSeek model/pricing docs](https://api-docs.deepseek.com/quick_start/pricing/); [LMSYS Chatbot Arena](https://arena.ai/leaderboard) | Broad ranking and model positioning; use task evals. |
| DeepSeek V4.1 Flash | Small | Lower-cost general and high-volume tasks | [DeepSeek model/pricing docs](https://api-docs.deepseek.com/quick_start/pricing/) | Tier based on provider's Flash positioning and price; verify accuracy. |
| GPT-OSS 120B on Groq | Frontier | High-capability open-weight reasoning/agentic model | [Groq model catalogue](https://console.groq.com/docs/models); [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) | Provider describes it as flagship open-weight; still validate locally. |
| Qwen 3.8 27B on Groq | Mid | Open-weight general-purpose candidate | [Groq model catalogue](https://console.groq.com/docs/models); [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) | Preview model; not recommended for production without availability check. |
| GPT-OSS 20B on Groq | Small | Lower-cost open-weight candidate | [Groq model catalogue](https://console.groq.com/docs/models); [Artificial Analysis](https://artificialanalysis.ai/leaderboards/models) | Small tier is a relative price/size heuristic, not a guarantee of lowest error. |

## Task-type quality floor used by the calculator

The implementation applies a minimum tier per task, then raises that floor according to the user's quality requirement. These are conservative product assumptions, not benchmark-derived universal truths.

| Task type | Cheapest-that-works minimum | Why this floor is used |
|---|---|---|
| Classification/extraction | Small | Often schema- or label-focused; require exact-match/F1 validation. |
| Summarisation | Small | Small models can be tested on coverage/factuality; raise the floor if long-context nuance matters. |
| Chat | Small | Broad chat quality varies; validate helpfulness and safety on real conversations. |
| Code generation | Mid | Code correctness and tool-use reliability justify a conservative mid-tier floor. |
| RAG/Q&A | Small | Groundedness and citation fidelity matter more than general leaderboard rank. |
| Agentic/multi-step | Mid | Tool-call correctness and recovery justify a conservative mid-tier floor. |

User quality settings can raise, but never lower, these floors. “Must stay frontier” permits only frontier candidates.

## Task-type guardrails

- **Classification/extraction:** start with small-tier candidates; require exact-match/F1 or schema-validity evals.
- **Summarisation:** compare factuality, coverage, and compression quality; do not use latency/price alone.
- **Chat and RAG/Q&A:** compare answer correctness, groundedness, refusal behaviour, and citation fidelity.
- **Code generation:** use unit-test pass rate and security review, not model labels.
- **Agentic/multi-step:** compare end-to-end task success, tool-call correctness, and recovery from tool errors.
- **Must stay frontier:** the calculator should not recommend a lower tier. It may recommend a cheaper frontier model only if it is cheaper on the provided token mix.

The current code assigns broad tiers in `lib/models.ts`. It does not yet encode different tiers per task type; that is a known limitation to resolve before claiming the app fully satisfies the assignment.
