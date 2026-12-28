import { createHash } from 'node:crypto';
import { createDefaultOptimizers } from '../optimizers/registry.js';
import type { CacheOptimizer, PromptPayload } from '../optimizers/types.js';

export interface OptimizationResult {
  readonly payload: PromptPayload;
  readonly prefixHash: string;
  readonly estimatedCacheHitPct: number;
  readonly toAnthropic: () => Record<string, unknown>;
  readonly toOpenAI: () => Record<string, unknown>;
}

export function optimizePrompt(
  input: PromptPayload,
  optimizers: readonly CacheOptimizer[] = createDefaultOptimizers(),
): OptimizationResult {
  let payload = input;
  for (const opt of optimizers) payload = opt.optimize(payload);

  const staticPrefix = JSON.stringify({
    system: payload.system ?? '',
    tools: payload.tools ?? [],
    ragChunks: payload.ragChunks ?? [],
  });
  const prefixHash = createHash('sha256').update(staticPrefix).digest('hex').slice(0, 16);
  const totalLen = staticPrefix.length + JSON.stringify(payload.messages ?? []).length;
  const estimatedCacheHitPct = totalLen === 0 ? 100 : Math.min(99, Math.round((staticPrefix.length / totalLen) * 100));

  const runtimeContext = payload.volatileVars
    ? Object.entries(payload.volatileVars).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k}: ${v}`).join('\n')
    : '';

  return {
    payload,
    prefixHash,
    estimatedCacheHitPct,
    toAnthropic: () => ({
      system: payload.system
        ? [{ type: 'text', text: payload.system, cache_control: { type: 'ephemeral' } }]
        : [],
      tools: payload.tools ?? [],
      messages: [
        ...(runtimeContext ? [{ role: 'user', content: `[Runtime Context]\n${runtimeContext}` }] : []),
        ...(payload.messages ?? []),
      ],
    }),
    toOpenAI: () => ({
      tools: (payload.tools ?? []).map((t) => ({ type: 'function', function: t })),
      messages: [
        ...(payload.system ? [{ role: 'system', content: payload.system }] : []),
        ...(runtimeContext ? [{ role: 'user', content: `[Runtime Context]\n${runtimeContext}` }] : []),
        ...(payload.messages ?? []),
      ],
    }),
  };
}
