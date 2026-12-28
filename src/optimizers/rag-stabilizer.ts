import { createHash } from 'node:crypto';
import type { CacheOptimizer } from './types.js';

function chunkKey(id: string | undefined, source: string | undefined, content: string): string {
  const hash = createHash('sha256').update(content.trim()).digest('hex').slice(0, 12);
  return `${id ?? source ?? ''}:${hash}`;
}

export const ragStabilizerOptimizer: CacheOptimizer = {
  name: 'rag-stabilizer',
  description: 'Deduplicates and deterministically orders RAG context chunks for prefix cache reuse.',
  optimize(payload) {
    if (!payload.ragChunks) return payload;
    const seen = new Set<string>();
    const keyed = payload.ragChunks
      .map((chunk) => ({ key: chunkKey(chunk.id, chunk.source, chunk.content), chunk }))
      .filter(({ key }) => {
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .sort((a, b) => a.key.localeCompare(b.key));
    return { ...payload, ragChunks: keyed.map((k) => k.chunk) };
  },
};
