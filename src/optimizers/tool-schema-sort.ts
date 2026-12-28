import type { CacheOptimizer } from './types.js';

function deepSort(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(deepSort);
  if (value !== null && typeof value === 'object') {
    const rec = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(rec).sort()) {
      sorted[key] = deepSort(rec[key]);
    }
    return sorted;
  }
  return value;
}

export const toolSchemaSortOptimizer: CacheOptimizer = {
  name: 'tool-schema-sort',
  description: 'Sorts tool definitions alphabetically by name and recursively sorts JSON schema keys.',
  optimize(payload) {
    if (!payload.tools) return payload;
    const tools = [...payload.tools]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((tool) => ({
        ...tool,
        input_schema: tool.input_schema !== undefined ? deepSort(tool.input_schema) : undefined,
        parameters: tool.parameters !== undefined ? deepSort(tool.parameters) : undefined,
      }));
    return { ...payload, tools };
  },
};
