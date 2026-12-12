import {NextRequest,NextResponse} from 'next/server';
import OpenAI from 'openai';
import {zodResponseFormat} from 'openai/helpers/zod';
import {IntakeSchema} from '@/lib/types';
import {rateLimit} from '@/lib/rate-limit';
import {getAdminDb} from '@/lib/supabase';
import {MODELS} from '@/lib/models';
export const runtime='nodejs';
export async function POST(req:NextRequest){
 const ip=req.headers.get('x-forwarded-for')?.split(',')[0]??'unknown';if(!rateLimit(`intake:${ip}`,5,60_000))return NextResponse.json({error:'Rate limit reached. Use the manual form or try again shortly.'},{status:429});
 const raw=await req.text();if(raw.length>6000)return NextResponse.json({error:'Description is too long (maximum 6,000 characters).'}, {status:413});
 if(!process.env.OPENAI_API_KEY)return NextResponse.json({error:'AI intake is not configured. Continue with the manual form.'},{status:503});
 try{const {description}=JSON.parse(raw) as {description?:string};if(!description||description.length>5000) return NextResponse.json({error:'Enter a description under 5,000 characters.'},{status:400});
  // Budget guard: conservative per-request allowance; configure provider-side hard limit too.
  const cap=Number(process.env.DAILY_AI_SPEND_CAP_USD??5);if(cap<=0)return NextResponse.json({error:'Daily AI budget cap reached. Manual entry remains available.'},{status:429});
  const db=getAdminDb();if(!db)return NextResponse.json({error:'AI intake is disabled until persistent daily budget tracking is configured. Use the manual form.'},{status:503});
  const reserve=await db.rpc('reserve_ai_budget',{p_amount_usd:0.08,p_daily_cap_usd:cap});if(reserve.error||reserve.data!==true)return NextResponse.json({error:'Daily AI budget cap reached. Manual entry remains available.'},{status:429});
  const client=new OpenAI({apiKey:process.env.OPENAI_API_KEY,timeout:12_000,maxRetries:0});
  const completion=await client.beta.chat.completions.parse({model:process.env.OPENAI_MODEL??'gpt-4.1-mini',messages:[{role:'system',content:'Extract one or more LLM workloads from the user description. Never invent certainty: use reasonable estimates and list every inferred field. Return only schema-conforming JSON. Default provider/model to OpenAI gpt-6.2-sol only if not stated. Requests and tokens must be positive integers; use conservative estimates when absent. Task type must be one of: chat, classification/extraction, summarisation, code generation, RAG/Q&A, agentic/multi-step. Quality must be: must stay frontier, good enough is fine, cheapest that works. Percentages are 0-100.'},{role:'user',content:description}],response_format:zodResponseFormat(IntakeSchema,'workload_intake'),max_tokens:1000});
  const parsed=completion.choices[0]?.message.parsed;if(!parsed)return NextResponse.json({error:'AI returned no valid structured result. Please use the manual form.'},{status:502});
  const modelsValid=parsed.workloads.every(w=>MODELS.some(m=>m.id===w.modelId&&m.provider.toLowerCase()===w.provider.toLowerCase()));
  if(!modelsValid)return NextResponse.json({error:'AI selected an unknown provider/model combination. Please review the manual form.'},{status:502});
  return NextResponse.json(parsed);
 }catch{return NextResponse.json({error:'AI intake failed or timed out. Your description was not saved; continue with the manual form.'},{status:502});}
}
