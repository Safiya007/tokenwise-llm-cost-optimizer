// In-memory fallback for single-instance demos. Use Upstash/Redis or platform rate limiting in production.
const buckets=new Map<string,{count:number;reset:number}>();
export function rateLimit(key:string,limit=8,windowMs=60_000){const now=Date.now();const item=buckets.get(key);if(!item||item.reset<now){buckets.set(key,{count:1,reset:now+windowMs});return true;}if(item.count>=limit)return false;item.count++;return true;}
