/** Response models of the RAGfly SDK (mirror of the Python SDK `ragfly/models.py`). */

export type Json = Record<string, unknown>;

export interface Chunk {
  text: string;
  page?: number | null;
  extra: Json;
  /** Opens the original at this chunk (web viewer, or the public original with `#page=N`). */
  openUrl?: string | null;
}

export interface Document {
  code: string | null;
  name: string | null;
  summary?: string | null;
  location?: string | null;
  url?: string | null;
  rrfScore?: number | null;
  maxSimilarity?: number | null;
  rerankScore?: number | null;
  /** How to open the original file (see `fs.how_to_open`). */
  fs?: Json | null;
  chunks: Chunk[];
  /**
   * Other fields of the document as the API sends them (snake_case), e.g. `validity` (whether the document
   * applies on the searched date) and `original_rerank_score`.
   */
  extra: Json;
}

export interface SearchResult {
  query: string;
  totalDocuments: number;
  totalChunks: number;
  durationMs?: number | null;
  documents: Document[];
  /** On a country corpus: read `getAnsweringGuide()` once and check your draft. */
  answeringGuideReminder?: string | null;
  /**
   * Other fields of the search response as the API sends them (snake_case), e.g. `destination`, `coverage`,
   * `validity_period` and `candidate_overview`.
   */
  extra: Json;
}

export interface AskResponse {
  answer: string;
  conversationId: number | null;
  /**
   * `COMPLETED` (`answer` is filled) or `IN_PROGRESS`: the answer is still being generated and `answer` is
   * empty; read it later with `getAnswer({ conversationId })`, without new quota.
   */
  status: string;
  /** Remaining fields of the answer (citations, usage, message id…). */
  extra: Json;
}

export interface AgentLayer {
  code: string;
  name: string;
  sha256: string;
}

export interface AgentTool {
  operation: string;
  publicName: string;
  inputSchema: Json;
  readOnly: boolean;
}

export type FunctionProfile = "user_chat" | "support_chat";

export interface AgentContext {
  functionProfile: FunctionProfile;
  systemPrompt: string;
  systemPromptHash: string;
  layers: AgentLayer[];
  identity: Json;
  tools: AgentTool[];
  limits: Record<string, number>;
}

export type OperationKind = "read" | "write" | "write_confirm";

export interface OperationSummary {
  code: string;
  kind: OperationKind;
  confirm_required: boolean;
  functions: string[];
}

export interface OperationDetail extends OperationSummary {
  input_schema: Json;
  output_schema: Json | null;
}

export interface OperationResult {
  code: string;
  kind: OperationKind;
  executed: boolean;
  confirm_required?: boolean;
  preview?: Json;
  result?: unknown;
}
