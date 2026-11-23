import type { AnalyzedCodeNode } from "../../../shared/types/codeMap";
import styles from "../CodeMapPage.module.css";

type Props = { node: AnalyzedCodeNode | null };

function NodeDetails({ node }: Props) {
  if (!node)
    return (
      <aside className={styles.panel}>
        <p className={styles.empty}>노드를 선택하면 파일 정보가 표시됩니다.</p>
      </aside>
    );
  return (
    <aside className={styles.panel}>
      <div className={styles.panelHeader}>
        <h2>
          <span className={styles.blueIcon}>▤</span> 파일 정보
        </h2>
      </div>
      <div className={styles.infoHeading}>
        <strong>{node.name}</strong>
        <span>{node.type}</span>
        <small>{node.path}</small>
      </div>
      <div className={styles.infoStats}>
        <div>
          <b>{node.lineCount}줄</b>
          <small>라인 수</small>
        </div>
        <div>
          <b>{new Date(node.modifiedAt).toLocaleDateString("ko-KR")}</b>
          <small>수정일</small>
        </div>
      </div>
      <p className={styles.description}>
        파일 경로와 import 관계는 현재 프로젝트의 소스에서 읽었습니다.
      </p>
    </aside>
  );
}

export default NodeDetails;
