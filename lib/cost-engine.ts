import {MODELS} from './models';
import type {Lever,LineResult,ModelPrice,Report,Workload} from './types';
const PER_MILLION=1_000_000;
const tierRank={small:1,mid:2,frontier:3} as const;
const taskFloor:Record<Workload['taskType'],keyof typeof tierRank>={'chat':'small','classification/extraction':'small','summarisation':'small','code generation':'mid','RAG/Q&A':'small','agentic/multi-step':'mid'};
function baseCost(w:Workload,m:ModelPrice){return w.requestsPerMonth*(w.inputTokens*m.input+w.outputTokens*m.output)/PER_MILLION;}
function chooseTier(w:Workload):ModelPrice[]{
 const userFloor=w.quality==='must stay frontier'?'frontier':w.quality==='good enough is fine'?'mid':'small';
 const minRank=Math.max(tierRank[userFloor],tierRank[taskFloor[w.taskType]]);
 return MODELS.filter(m=>tierRank[m.tier]>=minRank && (w.quality==='must stay frontier'?m.tier==='frontier':true)).sort((a,b)=>baseCost(w,a)-baseCost(w,b)).slice(0,3);
}
export function calculateLine(w:Workload):LineResult{
 const current=MODELS.find(m=>m.id===w.modelId); if(!current) throw new Error(`Unknown model: ${w.modelId}`);
 const currentCost=baseCost(w,current); const options=chooseTier(w); const cheapest=options[0]??current; const recommended=w.quality==='must stay frontier'?cheapest:(baseCost(w,cheapest)<currentCost?cheapest:current);
 // Select a single replacement first. Then apply cache, batch and routing to that replacement only.
 const recommendedBase=baseCost(w,recommended); let cost=recommendedBase; const levers:Lever[]=[];
 if(recommended.id!==current.id){levers.push({name:'Model downgrade',savings:Math.max(0,currentCost-recommendedBase),description:'Switch to the least expensive model in the selected quality tier; validate with task-specific evaluations.'});}
 if(recommended.cacheSupported&&recommended.cachedInput!==undefined&&w.repeatedPrefixPct>0){const inputTotal=w.requestsPerMonth*w.inputTokens;const cachedTokens=inputTotal*w.repeatedPrefixPct/100;const saving=cachedTokens*(recommended.input-recommended.cachedInput)/PER_MILLION;cost-=saving;levers.push({name:'Prompt caching',savings:saving,description:`${w.repeatedPrefixPct}% repeated input prefix priced at the model's cached-input rate.`});}
 if(recommended.batchSupported&&recommended.batchInput!==undefined&&recommended.batchOutput!==undefined&&w.batchablePct>0){const share=w.batchablePct/100;const saving=w.requestsPerMonth*share*(w.inputTokens*(recommended.input-recommended.batchInput)+w.outputTokens*(recommended.output-recommended.batchOutput))/PER_MILLION;cost-=saving;levers.push({name:'Batch pricing',savings:saving,description:`${w.batchablePct}% of requests use the provider's published batch rates.`});}
 // Route 20% of traffic to the cheapest small-tier model, but only when user permits downgrade.
 if(w.quality==='cheapest that works'||w.quality==='good enough is fine') {const small=MODELS.filter(m=>m.tier==='small').sort((a,b)=>baseCost(w,a)-baseCost(w,b))[0];if(small&&small.id!==recommended.id){const share=.2;const saving=share*(baseCost(w,recommended)-baseCost(w,small));cost-=saving;levers.push({name:'Routing',savings:saving,description:'Assumes 20% of simpler requests can be routed to the lowest-cost small model; validate with an eval set.'});}}
 // Meterline commitment is an additional assumed 20% discount; shown separately and applied last.
 const beforeCommit=cost; const commitment=beforeCommit*.2; cost-=commitment; levers.push({name:'Meterline committed capacity',savings:commitment,description:'Illustrative flat 20% discount assumption, not a public tariff.'});
 const totalSaving=currentCost-cost;
 return {workload:w,currentCost,recommended,recommendedBase,optimizedCost:Math.max(0,cost),options,levers,reason:recommended.id===current.id?'No eligible model in the selected tier is cheaper for this token mix, so the current model is retained.':`${recommended.name} is the lowest-cost option in the selected quality tier. Validate quality on representative prompts before switching.`};
}
export function calculateReport(workloads:Workload[],id='preview'):Report{
 const lines=workloads.map(calculateLine);const currentMonthly=lines.reduce((s,l)=>s+l.currentCost,0);const optimizedMonthly=lines.reduce((s,l)=>s+l.optimizedCost,0);
 const names=['Model downgrade','Prompt caching','Batch pricing','Routing','Meterline committed capacity'];
 const totalLevers=names.map(name=>({name,savings:lines.reduce((s,l)=>s+l.levers.filter(x=>x.name===name).reduce((a,x)=>a+x.savings,0),0),description:name==='Meterline committed capacity'?'Illustrative 20% commitment discount.':'Estimated savings; sequential levers prevent applying cache/batch to a discarded model.'}));
 return {id,createdAt:new Date().toISOString(),lines,currentMonthly,optimizedMonthly,monthlySavings:Math.max(0,currentMonthly-optimizedMonthly),annualSavings:Math.max(0,currentMonthly-optimizedMonthly)*12,totalLevers};
}
