# Pricing sources

**Snapshot checked:** 2026-12-11. All prices below are USD per 1 million text tokens, standard paid tier unless stated. Providers can change prices, model IDs, deprecations, cache eligibility, batch windows, and regional rates. Recheck each official page immediately before submission and update `lib/models.ts` and this file together.

| Provider / model | Input | Output | Cached input | Batch input / output | Official source / notes |
|---|---:|---:|---:|---:|---|
| OpenAI GPT-6.2 Astra | $4.00 | $20.00 | $0.20 | $2.00 / $10.00 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6.2 Sol | $1.00 | $5.00 | $0.05 | $0.50 / $2.50 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing) |
| OpenAI GPT-6 Luna | $0.05 | $0.25 | $0.005 | $0.025 / $0.125 | [OpenAI pricing](https://developers.openai.com/api/docs/pricing). |
| Claude Opus 5.5 | $2.00 | $10.00 | Not modelled | $1.00 / $5.00 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing); batch API is 50% off. |
| Claude Sonnet 5.5 | $1.00 | $5.00 | Not modelled | $0.50 / $2.50 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing); batch API is 50% off. |
| Claude Haiku 5.5 | $0.05 | $0.25 | Not modelled | $0.025 / $0.125 | [Anthropic pricing](https://platform.claude.com/docs/en/about-claude/pricing); batch API is 50% off. |
| Gemini 2.5 Pro | $1.25 | $10.00 | $0.125 | $0.625 / $5.00 | [Google Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing); assumes prompts at or below 200k tokens. |
| Gemini 2.5 Flash | $0.30 | $2.50 | $0.03 | $0.15 / $1.25 | [Google Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing). |
| Gemini 2.5 Flash-Lite | $0.10 | $0.40 | $0.01 | $0.05 / $0.20 | [Google Gemini pricing](https://ai.google.dev/gemini-api/docs/pricing). |
| Mistral Large 3 | $0.50 | $1.50 | Not modelled | Not modelled | [Mistral API pricing](https://mistral.ai/pricing/api/). |
| Mistral Medium 3.5 | $1.50 | $7.50 | Not modelled | Not modelled | [Mistral API pricing](https://mistral.ai/pricing/api/). |
| Mistral Small 4 | $0.15 | $0.60 | Not modelled | Not modelled | [Mistral API pricing](https://mistral.ai/pricing/api/). |
| DeepSeek V4 Pro | $0.66 off-peak | $1.98 off-peak | $0.022 off-peak | Not modelled | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/); peak rates differ (input $1.32, cache hit $0.044, output $3.96). |
| DeepSeek V4.1 Flash | $0.15 off-peak | $0.60 off-peak | $0.003 off-peak | Not modelled | [DeepSeek pricing](https://api-docs.deepseek.com/quick_start/pricing/); peak rates differ (input $0.30, cache hit $0.006, output $1.20). |
| GPT-OSS 120B hosted by Groq | $0.15 | $0.60 | Not modelled | Not modelled | [Groq supported models](https://console.groq.com/docs/models). |
| Qwen 3.8 27B hosted by Groq | $0.80 | $4.00 | Not modelled | Not modelled | [Groq supported models](https://console.groq.com/docs/models); preview listing, verify production status. |
| GPT-OSS 20B hosted by Groq | $0.075 | $0.30 | $0.037 | Not modelled | [Groq supported models](https://console.groq.com/docs/models). |

## Calculation assumptions

- Token cost = `requests × (input tokens × input rate + output tokens × output rate) / 1,000,000`.
- Batch savings apply only to the user-declared batchable share and only where the provider publishes a rate used in the catalogue.
- Cache savings apply only to repeated input tokens and only where a cache-read rate is present in the catalogue. Cache storage/write fees and minimum prefix thresholds are not yet modelled, so the result may overstate cache savings for some providers.
- DeepSeek uses off-peak pricing in this version; the UI should warn users that peak pricing can double rates.
- Groq is included as the hosted open-weight provider. Qwen 3.8 27B is shown as preview and should not be used for production routing until its status is confirmed.
- No free-tier pricing is used. Prices exclude taxes, tools, image/audio/video modalities, and other provider-specific surcharges.
- Meterline's 20% committed-capacity discount is an assignment assumption, not an independently published provider price.
