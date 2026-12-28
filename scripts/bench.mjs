import { performance } from 'node:perf_hooks';
import { optimizePrompt } from '../dist/index.mjs';
const payload = {
  system: 'You are a coding assistant. Current time: 2026-12-28T14:00:00Z.\nFollow strict rules.',
  tools: Array.from({ length: 12 }, (_, i) => ({ name: `tool_${12 - i}`, input_schema: { z: 1, a: 2, type: 'object' } })),
  ragChunks: Array.from({ length: 15 }, (_, i) => ({ id: `doc-${15 - i}`, content: `Reference snippet ${i}` })),
  messages: [{ role: 'user', content: 'Refactor the parser' }],
};
const iterations = 5000;
const start = performance.now();
for (let i = 0; i < iterations; i += 1) optimizePrompt(payload);
const elapsedMs = performance.now() - start;
console.log(JSON.stringify({ workload: '12 tools + 15 RAG chunks x 5000 runs', elapsedMs: Number(elapsedMs.toFixed(2)), runsPerSec: Math.round((iterations / elapsedMs) * 1000) }, null, 2));
