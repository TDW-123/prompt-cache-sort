import { readFileSync } from 'node:fs';
import { optimizePrompt } from './core/optimizer.js';
import type { PromptPayload } from './optimizers/types.js';

const argv = process.argv.slice(2);
const diffUsage = 'prompt-cache-sort cache-diff <left.json> <right.json>';
if (argv.includes('--help') || argv.includes('-h')) {
  console.log(`prompt-cache-sort v1.0.0
Usage: prompt-cache-sort <payload.json> [--provider anthropic|openai]
       ${diffUsage}`);
  process.exit(0);
}
if (argv.includes('--version') || argv.includes('-v')) { console.log('1.0.0'); process.exit(0); }
if (argv[0] === 'cache-diff') {
  const [, leftPath, rightPath] = argv;
  if (!leftPath || !rightPath || argv.length !== 3) {
    console.error(`Usage: ${diffUsage}`);
    process.exit(1);
  }

  // Parsing and re-serializing would hide differences in whitespace and escaping.
  const left = readFileSync(leftPath);
  const right = readFileSync(rightPath);
  const limit = Math.min(left.length, right.length);
  let offset = 0;
  while (offset < limit && left[offset] === right[offset]) offset += 1;
  const firstDiffByte = offset === limit && left.length === right.length ? null : offset;
  console.log(JSON.stringify({ firstDiffByte, leftBytes: left.length, rightBytes: right.length }));
  process.exit(0);
}

const file = argv.find((a) => !a.startsWith('--'));
if (!file) { console.error('Provide a JSON prompt payload file.'); process.exit(1); }
const raw = JSON.parse(readFileSync(file, 'utf8')) as PromptPayload;
const res = optimizePrompt(raw);
const providerIdx = argv.indexOf('--provider');
const provider = providerIdx !== -1 ? argv[providerIdx + 1] : undefined;
console.log(JSON.stringify(provider === 'anthropic' ? res.toAnthropic() : provider === 'openai' ? res.toOpenAI() : { prefixHash: res.prefixHash, estimatedCacheHitPct: res.estimatedCacheHitPct, payload: res.payload }, null, 2));
