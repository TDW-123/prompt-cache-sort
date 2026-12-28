# prompt-cache-sort

[![CI](https://github.com/TDW-123/prompt-cache-sort/actions/workflows/ci.yml/badge.svg)](https://github.com/TDW-123/prompt-cache-sort/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](package.json)

**Deterministic zero-dependency prompt, tool-schema, and RAG optimizer that stabilizes static prefixes for 90%+ Anthropic & OpenAI Prompt Cache hit rates.**

## Why This Exists

One shuffled JSON key in a tool schema, a timestamp inside your system prompt, or re-ordered RAG chunks silently busts LLM prompt caches and multiplies your bill by 5–10x. `prompt-cache-sort` canonicalizes every prefix deterministically in microseconds.

## Before / After

| Before | After (`prompt-cache-sort`) |
| --- | --- |
| Timestamps, UUIDs, unsorted tool schemas, duplicated RAG chunks bust cache on every call | Stable `prefixHash`, volatile vars moved to trailing context, ready-to-send `toAnthropic()` and `toOpenAI()` payloads |

## Benchmark

Measured on Node.js (`npm run bench`):

| Workload | Total Time | Throughput |
| --- | ---: | --- |
| 12 tools + 15 RAG chunks × 5,000 runs | 239.22 ms | **20,902 runs/sec** |

## Quick Start

```ts
import { optimizePrompt } from 'prompt-cache-sort';

const result = optimizePrompt({
  system: 'You are an assistant. Time: 2026-12-28T10:00:00Z',
  tools: [{ name: 'search', input_schema: { z: 1, a: 2 } }],
  ragChunks: [{ id: 'doc-1', content: 'API guide' }],
  messages: [{ role: 'user', content: 'How do I auth?' }],
});

console.log(result.prefixHash, result.estimatedCacheHitPct);
const anthropicBody = result.toAnthropic();
```

## Find where two payloads diverge

```sh
prompt-cache-sort cache-diff before.json after.json
```

This compares the files as raw bytes, including whitespace, key order and
trailing newlines. It does not optimize the inputs or print prompt content.
For `{"system":"café"}` and `{"system":"cafè"}` without trailing newlines:

```json
{"firstDiffByte":15,"leftBytes":18,"rightBytes":18}
```

`firstDiffByte` is zero-based. It is `null` for identical files and equals
the shorter length when one file is a prefix of the other. Both matches and
differences exit successfully. The offset describes the supplied files, not
a provider's tokenization or cache boundary.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) to add an optimizer pass in `src/optimizers/`.

## 15 Good First Issues

1. Add `gemini` context-cache payload formatter (`toGemini()`)
2. Add `bedrock` prompt-cache checkpoint formatter (`toBedrock()`)
3. Add `date-isolator` for standalone `YYYY-MM-DD` dates in system prompts
4. Add `multi-breakpoint` Anthropic `cache_control` placement helper
5. Add `xml-tag-sort` optimizer for `<rules>` blocks in prompts
6. Add `json-schema-strip-descriptions` compact mode
7. Add `markdown-table-normalizer` for stable prompt tables
8. [Compare prompt payload bytes with `cache-diff`](#find-where-two-payloads-diverge) (implemented)
9. Add `cost-savings-estimator` comparing cached vs uncached spend
10. Add `rag-semantic-bucket` grouping by source directory
11. Add `ip-address-isolator` moving client IPs to `volatileVars`
12. Add `prefix-length-validator` checking minimum 1024-token cache thresholds
13. Add `OpenAI Responses API` formatter
14. Add `stream-safe` helper preserving message ordering across turns
15. Add benchmark comparing JSON key sort vs Map-based canonicalization

## License

[MIT](LICENSE) © TDW-123
