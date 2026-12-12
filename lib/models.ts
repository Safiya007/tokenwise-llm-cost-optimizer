import type {ModelPrice} from './types';
// USD per 1M text tokens. Prices are a checked snapshot; re-verify official pages before launch.
export const MODELS:ModelPrice[]=[
 {provider:'OpenAI',id:'gpt-6.2-astra',name:'GPT-6.2 Astra',tier:'frontier',input:4,output:20,cachedInput:.2,batchInput:2,batchOutput:10,cacheSupported:true,batchSupported:true,source:'https://developers.openai.com/api/docs/pricing'},
 {provider:'OpenAI',id:'gpt-6.2-sol',name:'GPT-6.2 Sol',tier:'mid',input:1,output:5,cachedInput:.05,batchInput:.5,batchOutput:2.5,cacheSupported:true,batchSupported:true,source:'https://developers.openai.com/api/docs/pricing'},
 {provider:'OpenAI',id:'gpt-6-luna',name:'GPT-6 Luna',tier:'small',input:.05,output:.25,cachedInput:.005,batchInput:.025,batchOutput:.125,cacheSupported:true,batchSupported:true,source:'https://developers.openai.com/api/docs/pricing'},
 {provider:'Anthropic',id:'claude-opus-5.5',name:'Claude Opus 5.5',tier:'frontier',input:2,output:10,batchInput:1,batchOutput:5,batchSupported:true,source:'https://platform.claude.com/docs/en/about-claude/pricing'},
 {provider:'Anthropic',id:'claude-sonnet-5.5',name:'Claude Sonnet 5.5',tier:'mid',input:1,output:5,batchInput:.5,batchOutput:2.5,batchSupported:true,source:'https://platform.claude.com/docs/en/about-claude/pricing'},
 {provider:'Anthropic',id:'claude-haiku-5.5',name:'Claude Haiku 5.5',tier:'small',input:.05,output:.25,batchInput:.025,batchOutput:.125,batchSupported:true,source:'https://platform.claude.com/docs/en/about-claude/pricing'},
 {provider:'Google',id:'gemini-2.5-pro',name:'Gemini 2.5 Pro',tier:'frontier',input:1.25,output:10,cachedInput:.125,batchInput:.625,batchOutput:5,cacheSupported:true,batchSupported:true,source:'https://ai.google.dev/gemini-api/docs/pricing'},
 {provider:'Google',id:'gemini-2.5-flash',name:'Gemini 2.5 Flash',tier:'mid',input:.3,output:2.5,cachedInput:.03,batchInput:.15,batchOutput:1.25,cacheSupported:true,batchSupported:true,source:'https://ai.google.dev/gemini-api/docs/pricing'},
 {provider:'Google',id:'gemini-2.5-flash-lite',name:'Gemini 2.5 Flash-Lite',tier:'small',input:.1,output:.4,cachedInput:.01,batchInput:.05,batchOutput:.2,cacheSupported:true,batchSupported:true,source:'https://ai.google.dev/gemini-api/docs/pricing'},
 {provider:'Mistral',id:'mistral-large-latest',name:'Mistral Large 3',tier:'frontier',input:.5,output:1.5,source:'https://mistral.ai/pricing/api/'},
 {provider:'Mistral',id:'mistral-medium-latest',name:'Mistral Medium 3.5',tier:'mid',input:1.5,output:7.5,source:'https://mistral.ai/pricing/api/'},
 {provider:'Mistral',id:'mistral-small-latest',name:'Mistral Small 4',tier:'small',input:.15,output:.6,source:'https://mistral.ai/pricing/api/'},
 {provider:'DeepSeek',id:'deepseek-v4-pro',name:'DeepSeek V4 Pro',tier:'frontier',input:.66,output:1.98,cachedInput:.022,cacheSupported:true,source:'https://api-docs.deepseek.com/quick_start/pricing/',notes:'Off-peak rates; peak rates differ.'},
 {provider:'DeepSeek',id:'deepseek-v4.1-flash',name:'DeepSeek V4.1 Flash',tier:'small',input:.15,output:.6,cachedInput:.003,cacheSupported:true,source:'https://api-docs.deepseek.com/quick_start/pricing/',notes:'Off-peak rates; peak rates differ.'},
 {provider:'Groq',id:'openai/gpt-oss-120b',name:'GPT-OSS 120B (Groq)',tier:'frontier',input:.15,output:.60,source:'https://console.groq.com/docs/models'},
 {provider:'Groq',id:'qwen/qwen3.8-27b',name:'Qwen 3.8 27B (Groq)',tier:'mid',input:.80,output:4.00,source:'https://console.groq.com/docs/models',notes:'Preview model; verify production availability before recommending.'},
 {provider:'Groq',id:'openai/gpt-oss-20b',name:'GPT-OSS 20B (Groq)',tier:'small',input:.075,output:.30,cachedInput:.037,cacheSupported:true,source:'https://console.groq.com/docs/models'},
 
];
export const PROVIDERS=[...new Set(MODELS.map(m=>m.provider))];
