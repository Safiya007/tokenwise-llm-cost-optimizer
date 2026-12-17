import {describe,it,expect} from 'vitest';import {calculateLine,calculateReport} from '../lib/cost-engine';import type {Workload} from '../lib/types';
const w:Workload={provider:'OpenAI',modelId:'gpt-6.2-astra',requestsPerMonth:100000,inputTokens:1000,outputTokens:200,taskType:'classification/extraction',quality:'cheapest that works',repeatedPrefixPct:50,batchablePct:40,inferredFields:[]};
describe('cost engine',()=>{
it('calculates current spend from per-million token prices',()=>{
  const r=calculateLine({
    ...w,
    quality:'must stay frontier',
    repeatedPrefixPct:0,
    batchablePct:0
  });

  const expected =
    (w.requestsPerMonth * w.inputTokens * 4 +
     w.requestsPerMonth * w.outputTokens * 20) / 1_000_000;

  expect(r.currentCost).toBeCloseTo(expected);
});
 it('returns a recommended model and at most three options',()=>{const r=calculateLine(w);expect(r.recommended).toBeDefined();expect(r.options.length).toBeLessThanOrEqual(3);});
 it('applies cache savings using the recommended model rate, not the replaced model rate',()=>{const r=calculateLine(w);const cache=r.levers.find(x=>x.name==='Prompt caching');if(cache){const expected=w.requestsPerMonth*w.inputTokens*(w.repeatedPrefixPct/100)*(r.recommended.input-(r.recommended.cachedInput??r.recommended.input))/1_000_000;expect(cache.savings).toBeCloseTo(expected);}});
 it('proves levers are not double-counted: their sum equals total savings',()=>{const r=calculateLine(w);expect(r.levers.reduce((sum,x)=>sum+x.savings,0)).toBeCloseTo(r.currentCost-r.optimizedCost);});
 it('does not produce negative optimized cost',()=>{expect(calculateLine(w).optimizedCost).toBeGreaterThanOrEqual(0);});
 it('calculates report totals across multiple lines',()=>{const r=calculateReport([w,{...w,requestsPerMonth:50000}]);expect(r.lines).toHaveLength(2);expect(r.currentMonthly).toBeCloseTo(r.lines.reduce((s,x)=>s+x.currentCost,0));});
 it('annual savings equals monthly savings times twelve',()=>{const r=calculateReport([w]);expect(r.annualSavings).toBeCloseTo(r.monthlySavings*12);});
 it('includes explicit commitment discount as a separate lever',()=>{const r=calculateLine(w);expect(r.levers.some(x=>x.name==='Meterline committed capacity')).toBe(true);});
 it('keeps savings non-negative in the report',()=>{const r=calculateReport([w]);expect(r.monthlySavings).toBeGreaterThanOrEqual(0);});
 it('throws on an unknown provider/model combination', () => {
  expect(() =>
    calculateLine({ ...w, modelId: 'unknown' })
  ).toThrow('Unknown provider/model combination');
});
});
it('does not apply batch input savings to already cached tokens', () => {
  const r = calculateLine(w);

  const batch = r.levers.find(
    (x) => x.name === 'Batch pricing'
  );

  expect(batch).toBeDefined();

  const uncachedInputTokens =
    w.requestsPerMonth *
    w.inputTokens *
    (1 - w.repeatedPrefixPct / 100);

  const expectedInputSaving =
    uncachedInputTokens *
    (w.batchablePct / 100) *
    (r.recommended.input - r.recommended.batchInput!) /
    1_000_000;

  const expectedOutputSaving =
    w.requestsPerMonth *
    w.outputTokens *
    (w.batchablePct / 100) *
    (r.recommended.output - r.recommended.batchOutput!) /
    1_000_000;

  expect(batch!.savings).toBeCloseTo(
    expectedInputSaving + expectedOutputSaving
  );
});

it('rejects a mismatched provider and model combination', () => {
  expect(() =>
    calculateLine({
      ...w,
      provider: 'Anthropic',
      modelId: 'gpt-6.2-astra',
    })
  ).toThrow('Unknown provider/model combination');
});

it('applies the commitment discount to the remaining cost', () => {
  const r = calculateLine(w);

  const commitment = r.levers.find(
    (x) => x.name === 'Meterline committed capacity'
  );

  expect(commitment).toBeDefined();

  expect(commitment!.savings).toBeCloseTo(
    r.optimizedCost / 0.8 * 0.2
  );
});
