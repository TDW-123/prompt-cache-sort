import type { CacheOptimizer } from './types.js';

const TIMESTAMP_RE = /\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\b/g;
const UUID_RE = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi;

export const volatileIsolatorOptimizer: CacheOptimizer = {
  name: 'volatile-isolator',
  description: 'Moves volatile timestamps and request IDs out of the static system prefix into volatileVars.',
  optimize(payload) {
    if (!payload.system) return payload;
    const volatile: Record<string, string> = { ...(payload.volatileVars ?? {}) };
    let system = payload.system;
    let idx = 0;
    system = system.replace(TIMESTAMP_RE, (match) => {
      idx += 1;
      const key = `REQUEST_TIME_${idx}`;
      volatile[key] = match;
      return `{{${key}}}`;
    });
    system = system.replace(UUID_RE, (match) => {
      idx += 1;
      const key = `REQUEST_ID_${idx}`;
      volatile[key] = match;
      return `{{${key}}}`;
    });
    return {
      ...payload,
      system,
      volatileVars: Object.keys(volatile).length > 0 ? volatile : payload.volatileVars,
    };
  },
};
