import { prefixPartitionOptimizer } from './prefix-partition.js';
import { ragStabilizerOptimizer } from './rag-stabilizer.js';
import { toolSchemaSortOptimizer } from './tool-schema-sort.js';
import type { CacheOptimizer } from './types.js';
import { volatileIsolatorOptimizer } from './volatile-isolator.js';

export function createDefaultOptimizers(): CacheOptimizer[] {
  return [prefixPartitionOptimizer, volatileIsolatorOptimizer, toolSchemaSortOptimizer, ragStabilizerOptimizer];
}

export { prefixPartitionOptimizer, ragStabilizerOptimizer, toolSchemaSortOptimizer, volatileIsolatorOptimizer };
export type { CacheOptimizer, PromptMessage, PromptPayload, RagChunk, ToolDef } from './types.js';
