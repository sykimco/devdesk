import type { CodeMapSnapshot } from "../../../shared/types/codeMap";
import { isCheckedFile } from "../healthChecks";
import styles from "../CodeMapPage.module.css";

type Props = {
  snapshot: CodeMapSnapshot;
  cycles: number;
  cycleFileCount: number;
  unusedCount: number;
  unusedFolders: number;
  selectionKind: string;
  onSelect: (kind: "cycles" | "unused") => void;
};

export function CodeMapStats({
  snapshot,
  cycles,
  cycleFileCount,
  unusedCount,
  unusedFolders,
  selectionKind,
  onSelect,
}: Props) {
  const languages = { java: 0, script: 0, python: 0, other: 0 };
  for (const node of snapshot.nodes) {
    if (node.path.endsWith(".java")) languages.java += 1;
    else if (isCheckedFile(node.path)) languages.script += 1;
    else if (node.path.endsWith(".py")) languages.python += 1;
    else languages.other += 1;
  }
  const runtimeEdgeCount = snapshot.edges.filter(
    (edge) => edge.relation !== "type",
  ).length;
  return (
    <div className={styles.statRow}>
      <div>
        <p className={styles.statLabel}>Files</p>
        <p className={styles.statValue}>{snapshot.nodes.length}</p>
        <p className={styles.statSub}>
          {[
            languages.java ? `Java ${languages.java}` : "",
            languages.script ? `TS/JS ${languages.script}` : "",
            languages.python ? `Python ${languages.python}` : "",
            languages.other ? `기타 ${languages.other}` : "",
          ]
            .filter(Boolean)
            .join(" / ")}
        </p>
      </div>
      <div>
        <p className={styles.statLabel}>Edges</p>
        <p className={styles.statValue}>{snapshot.edges.length}</p>
        <p className={styles.statSub}>런타임 {runtimeEdgeCount}</p>
      </div>
      {cycles > 0 && (
        <button
          type="button"
          aria-pressed={selectionKind === "cycles"}
          className={
            selectionKind === "cycles" ? styles.statLinkActive : styles.statLink
          }
          onClick={() => onSelect("cycles")}
        >
          <span className={styles.statLabel}>순환 참조</span>
          <span className={styles.statValueIssue}>{cycles}</span>
          <span className={styles.statSub}>파일 {cycleFileCount}개</span>
        </button>
      )}
      {unusedCount > 0 && (
        <button
          type="button"
          aria-pressed={selectionKind === "unused"}
          className={
            selectionKind === "unused" ? styles.statLinkActive : styles.statLink
          }
          onClick={() => onSelect("unused")}
        >
          <span className={styles.statLabel}>고립 파일</span>
          <span className={styles.statValue}>{unusedCount}</span>
          <span className={styles.statSub}>폴더 {unusedFolders}곳</span>
        </button>
      )}
    </div>
  );
}
