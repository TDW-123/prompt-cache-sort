import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { optimizePrompt } from '../dist/index.mjs';

const require = createRequire(import.meta.url);

test('cache-diff reports the first differing byte without normalizing or printing prompts', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'prompt-diff-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const left = join(dir, 'before.json');
  const right = join(dir, 'after.json');
  function compare(a, b) {
    writeFileSync(left, a);
    writeFileSync(right, b);
    const output = execFileSync(process.execPath, ['dist/cli.mjs', 'cache-diff', left, right], { encoding: 'utf8' });
    return JSON.parse(output);
  }

  const prompt = '{"system":"café"}';
  assert.deepEqual(compare(prompt, '{"system":"cafè"}'), {
    firstDiffByte: 15, leftBytes: 18, rightBytes: 18,
  });
  assert.equal(compare(prompt, prompt).firstDiffByte, null);
  assert.equal(compare(prompt, `${prompt}\n`).firstDiffByte, 18);
  assert.equal(compare(`${prompt}\n`, prompt).firstDiffByte, 18);
  assert.equal(compare(prompt, ` ${prompt}`).firstDiffByte, 0);
});

test('cache-diff needs two files', () => {
  const result = spawnSync(process.execPath, ['dist/cli.mjs', 'cache-diff', 'only.json'], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Usage: prompt-cache-sort cache-diff/);
});

test('produces identical prefixHash regardless of tool order, schema key order, timestamp, or RAG order', () => {
  const a = optimizePrompt({
    system: 'You are a senior TypeScript systems engineer following strict security, performance, and testing guidelines. '.repeat(8) + 'Now: 2026-12-28T10:00:00Z  \r\nID: 123e4567-e89b-12d3-a456-426614174000',
    tools: [
      { name: 'zebra', input_schema: { z: 1, a: 2 } },
      { name: 'alpha', parameters: { b: true, a: false } },
    ],
    ragChunks: [
      { id: '2', content: 'second doc' },
      { id: '1', content: 'first doc' },
      { id: '1', content: 'first doc' },
    ],
    messages: [{ role: 'user', content: 'Hello' }],
  });

  const cjs = require('../dist/index.cjs');
  const b = cjs.optimizePrompt({
    system: 'You are a senior TypeScript systems engineer following strict security, performance, and testing guidelines. '.repeat(8) + 'Now: 2026-12-29T23:59:59Z\nID: 999e4567-e89b-12d3-a456-426614174999',
    tools: [
      { name: 'alpha', parameters: { a: false, b: true } },
      { name: 'zebra', input_schema: { a: 2, z: 1 } },
    ],
    ragChunks: [
      { id: '1', content: 'first doc' },
      { id: '2', content: 'second doc' },
    ],
    messages: [{ role: 'user', content: 'Hello' }],
  });

  assert.equal(a.prefixHash, b.prefixHash);
  assert.equal(a.payload.ragChunks.length, 2);
  assert.equal(a.payload.tools[0].name, 'alpha');
  assert.ok(a.estimatedCacheHitPct >= 90);
  const anthropic = a.toAnthropic();
  assert.equal(anthropic.system[0].cache_control.type, 'ephemeral');
});
