import type { CodeEdge, CodeNode } from "./models";

export interface AnalyzedCodeNode extends CodeNode {
  lineCount: number;
  modifiedAt: string;
  /**
   * 다른 파일이 import 하지 않아도 쓰이는 파일이면 그 이유.
   * 프레임워크가 직접 부르는 클래스, 테스트, 설정 파일, 앱 진입점이 여기에 해당한다.
   */
  entryReason?: string;
}

/** Health 탭의 아키텍처 규칙. from 경로의 파일이 to 경로의 파일을 쓰면 위반이다. */
export interface DependencyRule {
  id: string;
  projectId: string;
  from: string;
  to: string;
  createdAt: string;
}

export interface CodeMapSnapshot {
  nodes: AnalyzedCodeNode[];
  edges: CodeEdge[];
  partial: boolean;
}
