import { z } from 'zod';
export const TaskType = z.enum(['chat','classification/extraction','summarisation','code generation','RAG/Q&A','agentic/multi-step']);
export const Quality = z.enum(['must stay frontier','good enough is fine','cheapest that works']);
export const WorkloadSchema = z.object({
  provider:z.string(), modelId:z.string(), requestsPerMonth:z.number().int().positive().max(100_000_000),
  inputTokens:z.number().int().nonnegative().max(10_000_000), outputTokens:z.number().int().nonnegative().max(10_000_000),
  taskType:TaskType, quality:Quality, repeatedPrefixPct:z.number().min(0).max(100), batchablePct:z.number().min(0).max(100),
  inferredFields:z.array(z.string())
});
export const IntakeSchema=z.object({workloads:z.array(WorkloadSchema).min(1).max(10)});
export type Workload=z.infer<typeof WorkloadSchema>;
export type ModelPrice={provider:string;id:string;name:string;tier:'frontier'|'mid'|'small';input:number;output:number;cachedInput?:number;batchInput?:number;batchOutput?:number;cacheSupported?:boolean;batchSupported?:boolean;source:string;notes?:string};
export type Lever={name:string;savings:number;description:string};
export type LineResult={workload:Workload;currentCost:number;recommended:ModelPrice;recommendedBase:number;optimizedCost:number;options:ModelPrice[];levers:Lever[];reason:string};
export type Report={id:string;createdAt:string;lines:LineResult[];currentMonthly:number;optimizedMonthly:number;monthlySavings:number;annualSavings:number;totalLevers:Lever[]};
