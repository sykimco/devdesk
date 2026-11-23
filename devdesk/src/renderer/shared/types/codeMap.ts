import type { CodeEdge, CodeNode } from "./models";

export interface AnalyzedCodeNode extends CodeNode {
  lineCount: number;
  modifiedAt: string;
}

export interface CodeMapSnapshot {
  nodes: AnalyzedCodeNode[];
  edges: CodeEdge[];
  partial: boolean;
}
