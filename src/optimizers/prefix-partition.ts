import type { CacheOptimizer } from './types.js';

export const prefixPartitionOptimizer: CacheOptimizer = {
  name: 'prefix-partition',
  description: 'Normalizes line endings and trims trailing whitespace in static system prompts.',
  optimize(payload) {
    if (!payload.system) return payload;
    const normalized = payload.system
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/, ''))
      .join('\n')
      .trim();
    return { ...payload, system: normalized };
  },
};
