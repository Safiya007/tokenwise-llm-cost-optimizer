
import { MODELS } from './models';
import type {
  Lever,
  LineResult,
  ModelPrice,
  Report,
  Workload,
} from './types';

const PER_MILLION = 1_000_000;

const tierRank = {
  small: 1,
  mid: 2,
  frontier: 3,
} as const;

const taskFloor: Record<Workload['taskType'], keyof typeof tierRank> = {
  chat: 'small',
  'classification/extraction': 'small',
  summarisation: 'small',
  'code generation': 'mid',
  'RAG/Q&A': 'small',
  'agentic/multi-step': 'mid',
};

function baseCost(w: Workload, m: ModelPrice): number {
  return (
    w.requestsPerMonth *
    (w.inputTokens * m.input + w.outputTokens * m.output) /
    PER_MILLION
  );
}

function chooseTier(w: Workload): ModelPrice[] {
  const userFloor =
    w.quality === 'must stay frontier'
      ? 'frontier'
      : w.quality === 'good enough is fine'
        ? 'mid'
        : 'small';

  const minRank = Math.max(
    tierRank[userFloor],
    tierRank[taskFloor[w.taskType]],
  );

  return MODELS
    .filter(
      (m) =>
        tierRank[m.tier] >= minRank &&
        (w.quality !== 'must stay frontier' || m.tier === 'frontier'),
    )
    .sort((a, b) => baseCost(w, a) - baseCost(w, b))
    .slice(0, 3);
}

export function calculateLine(w: Workload): LineResult {
  const current = MODELS.find(
    (m) => m.id === w.modelId && m.provider === w.provider,
  );

  if (!current) {
    throw new Error(`Unknown provider/model combination: ${w.provider}/${w.modelId}`);
  }

  const currentCost = baseCost(w, current);
  const options = chooseTier(w);
  const cheapest = options[0] ?? current;

  const recommended =
    w.quality === 'must stay frontier'
      ? cheapest
      : baseCost(w, cheapest) < currentCost
        ? cheapest
        : current;

  const recommendedBase = baseCost(w, recommended);
  let cost = recommendedBase;

  const levers: Lever[] = [];

  // 1. Model replacement savings.
  if (recommended.id !== current.id) {
    levers.push({
      name: 'Model downgrade',
      savings: Math.max(0, currentCost - recommendedBase),
      description:
        'Switch to the least expensive model in the selected quality tier. Validate with task-specific evaluations.',
    });
  }

  // 2. Prompt caching: apply only to repeated input tokens.
  let remainingInputTokens =
    w.requestsPerMonth * w.inputTokens;

  if (
    recommended.cacheSupported &&
    recommended.cachedInput !== undefined &&
    w.repeatedPrefixPct > 0
  ) {
    const cachedTokens =
      remainingInputTokens * w.repeatedPrefixPct / 100;

    const saving =
      cachedTokens *
      (recommended.input - recommended.cachedInput) /
      PER_MILLION;

    cost -= saving;
    remainingInputTokens -= cachedTokens;

    levers.push({
      name: 'Prompt caching',
      savings: saving,
      description:
        `${w.repeatedPrefixPct}% of input tokens receive the model's cached-input rate.`,
    });
  }

  // 3. Batch pricing: apply only to the remaining input tokens
  // and eligible output tokens.
  if (
    recommended.batchSupported &&
    recommended.batchInput !== undefined &&
    recommended.batchOutput !== undefined &&
    w.batchablePct > 0
  ) {
    const share = w.batchablePct / 100;

    const batchInputTokens = remainingInputTokens * share;
    const batchOutputTokens =
      w.requestsPerMonth * w.outputTokens * share;

    const inputSaving =
      batchInputTokens *
      (recommended.input - recommended.batchInput) /
      PER_MILLION;

    const outputSaving =
      batchOutputTokens *
      (recommended.output - recommended.batchOutput) /
      PER_MILLION;

    const saving = inputSaving + outputSaving;

    cost -= saving;

    levers.push({
      name: 'Batch pricing',
      savings: saving,
      description:
        `${w.batchablePct}% of remaining input tokens and eligible output tokens receive batch pricing.`,
    });
  }

  // 4. Routing: apply to the remaining cost, not the original cost.
  if (
    w.quality === 'cheapest that works' ||
    w.quality === 'good enough is fine'
  ) {
    const small = MODELS
      .filter((m) => m.tier === 'small')
      .sort((a, b) => baseCost(w, a) - baseCost(w, b))[0];

    if (small && small.id !== recommended.id) {
      const share = 0.2;
      const saving = Math.max(
        0,
        cost * share *
          (1 - baseCost(w, small) / Math.max(recommendedBase, 0.000001)),
      );

      cost -= saving;

      levers.push({
        name: 'Routing',
        savings: saving,
        description:
          'Assumes 20% of eligible traffic can use the lowest-cost small model. Validate with an evaluation set.',
      });
    }
  }

  // 5. Meterline commitment: final illustrative discount.
  const commitment = cost * 0.2;
  cost -= commitment;

  levers.push({
    name: 'Meterline committed capacity',
    savings: commitment,
    description:
      'Illustrative flat 20% commitment discount assumption, not a public tariff.',
  });

  return {
    workload: w,
    currentCost,
    recommended,
    recommendedBase,
    optimizedCost: Math.max(0, cost),
    options,
    levers,
    reason:
      recommended.id === current.id
        ? 'No eligible model in the selected tier is cheaper for this token mix, so the current model is retained.'
        : `${recommended.name} is the lowest-cost option in the selected quality tier. Validate quality on representative prompts before switching.`,
  };
}

export function calculateReport(
  workloads: Workload[],
  id = 'preview',
): Report {
  const lines = workloads.map(calculateLine);

  const currentMonthly = lines.reduce(
    (sum, line) => sum + line.currentCost,
    0,
  );

  const optimizedMonthly = lines.reduce(
    (sum, line) => sum + line.optimizedCost,
    0,
  );

  const names = [
    'Model downgrade',
    'Prompt caching',
    'Batch pricing',
    'Routing',
    'Meterline committed capacity',
  ];

  const totalLevers = names.map((name) => ({
    name,
    savings: lines.reduce(
      (sum, line) =>
        sum +
        line.levers
          .filter((lever) => lever.name === name)
          .reduce((total, lever) => total + lever.savings, 0),
      0,
    ),
    description:
      name === 'Meterline committed capacity'
        ? 'Illustrative 20% commitment discount.'
        : 'Estimated savings from sequential optimization steps.',
  }));

  const monthlySavings = Math.max(
    0,
    currentMonthly - optimizedMonthly,
  );

  return {
    id,
    createdAt: new Date().toISOString(),
    lines,
    currentMonthly,
    optimizedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    totalLevers,
  };
}
