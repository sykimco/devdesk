import type { CodeNode } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";

type Props = { node: CodeNode | null };
const methods = [
  ["startBattle()", "public"],
  ["processTurn()", "private"],
  ["applyStatusEffect()", "private"],
  ["calculateReward()", "private"],
  ["endBattle()", "public"],
];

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
          <b>약 420줄</b>
          <small>라인 수 · 목업</small>
        </div>
        <div>
          <b>2026-10-10</b>
          <small>수정일 · 목업</small>
        </div>
      </div>
      <h3 className={styles.subHeading}>⌄ 주요 역할</h3>
      <p className={styles.description}>
        {node.name}의 주요 동작과 의존성을 확인합니다. 현재 표시되는 설명은
        화면용 예시입니다.
      </p>
      <h3 className={styles.subHeading}>
        ⌄ 주요 메서드 <span>(목업)</span>
      </h3>
      <div className={styles.methodList}>
        {methods.map(([name, access], index) => (
          <div key={name}>
            <i className={index % 2 ? styles.redDot : styles.greenDot} />
            <span>{name}</span>
            <small>{access}</small>
          </div>
        ))}
      </div>
    </aside>
  );
}

export default NodeDetails;
