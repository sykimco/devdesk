import type { CodeMapSnapshot } from "../../../shared/types/codeMap";
import type { CodeNode } from "../../../shared/types/models";
import CodeMapInsights from "./CodeMapInsights";
import styles from "../CodeMapPage.module.css";

type Props = {
  node: CodeNode | null;
  snapshot: CodeMapSnapshot;
  projectPath: string;
  onSelect: (id: string) => void;
};

function NodeDetails({ node, snapshot, projectPath, onSelect }: Props) {
  return (
    <aside className={styles.details} aria-label="파일 상세">
      <h2 className={styles.panelTitle}>파일 상세</h2>
      {!node ? (
        <div className={styles.detailsEmpty}>
          <p>탐색기나 그래프에서 파일을 선택해 주세요.</p>
          <strong>{snapshot.nodes.length}개 파일</strong>
          <span>{snapshot.edges.length}개 import 관계를 분석했습니다.</span>
        </div>
      ) : (
        <>
          <div className={styles.infoHeading}>
            <strong>{node.name}</strong>
            <span>{node.type}</span>
            <small title={`${projectPath}/${node.path}`}>
              {projectPath.replace(/[\\/]$/, "")}/{node.path}
            </small>
          </div>
          <CodeMapInsights
            node={node}
            nodes={snapshot.nodes}
            edges={snapshot.edges}
            projectPath={projectPath}
            onSelect={onSelect}
          />
        </>
      )}
    </aside>
  );
}

export default NodeDetails;
