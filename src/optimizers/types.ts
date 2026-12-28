export interface PromptMessage {
  readonly role: 'system' | 'user' | 'assistant' | 'tool';
  readonly content: string;
}

export interface ToolDef {
  readonly name: string;
  readonly description?: string | undefined;
  readonly input_schema?: unknown;
  readonly parameters?: unknown;
}

export interface RagChunk {
  readonly id?: string | undefined;
  readonly source?: string | undefined;
  readonly content: string;
}

export interface PromptPayload {
  readonly system?: string | undefined;
  readonly tools?: readonly ToolDef[] | undefined;
  readonly ragChunks?: readonly RagChunk[] | undefined;
  readonly messages?: readonly PromptMessage[] | undefined;
  readonly volatileVars?: Readonly<Record<string, string>> | undefined;
}

export interface CacheOptimizer {
  readonly name: string;
  readonly description: string;
  optimize(payload: PromptPayload): PromptPayload;
}
