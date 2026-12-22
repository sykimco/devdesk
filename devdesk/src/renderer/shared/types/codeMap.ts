import type { CodeEdge, CodeNode } from "./models";

export interface AnalyzedCodeNode extends CodeNode {
  lineCount: number;
  modifiedAt: string;
  /**
   * 다른 파일이 import 하지 않아도 쓰이는 파일이면 그 이유.
   * 프레임워크가 직접 부르는 클래스, 테스트, 설정 파일, 앱 진입점이 여기에 해당한다.
   */
  entryReason?: string;
  /** 이름이 실행할 때 정해져서 선으로 잇지 못한 import 수 */
  dynamicImportCount?: number;
}

export interface CodeMapSnapshot {
  nodes: AnalyzedCodeNode[];
  edges: CodeEdge[];
  partial: boolean;
}
