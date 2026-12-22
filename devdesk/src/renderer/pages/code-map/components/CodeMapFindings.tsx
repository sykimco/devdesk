import { useState } from "react";
import type { CodeEdge } from "../../../shared/types/models";
import { ShowMoreButton } from "../../../shared/components/ShowMoreButton/ShowMoreButton";
import { edgeKey } from "./CodeMapGraph";
import { RELATION_LABELS } from "./FileDependencies";
import type { UnusedIssue } from "../healthChecks";
import styles from "../CodeMapPage.module.css";

const ISSUE_LIST_LIMIT = 10;
const fileName = (id: string) => id.slice(id.lastIndexOf("/") + 1);

type Props = {
  /** 폴더 화면이고 누를 수 있는 선이 있는지 */
  folderVisible: boolean;
  pickedEdge: string | null;
  pickedLabel: string;
  pickedPairs: CodeEdge[];
  cycleEdgeKeys: ReadonlySet<string>;
  cycleFileIds: string[];
  unused: UnusedIssue[];
  showUnused: boolean;
  onOpenFile: (id: string) => void;
};

export function CodeMapFindings({
  folderVisible,
  pickedEdge,
  pickedLabel,
  pickedPairs,
  cycleEdgeKeys,
  cycleFileIds,
  unused,
  showUnused,
  onOpenFile,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const shownRows = expanded
    ? cycleFileIds
    : cycleFileIds.slice(0, ISSUE_LIST_LIMIT);

  return (
    <>
      {folderVisible &&
        (pickedEdge ? (
          <div className={styles.issueFiles}>
            <p className={styles.pairHead}>
              {pickedLabel} <span>파일 관계 {pickedPairs.length}개</span>
            </p>
            <ul>
              {pickedPairs.map((edge) => (
                <li key={edgeKey(edge)}>
                  <button
                    type="button"
                    className={styles.fileRow}
                    onClick={() => onOpenFile(edge.source)}
                    title={`${edge.source} → ${edge.target}`}
                  >
                    <span>{fileName(edge.source)}</span>
                    <span className={styles.fileRowArrow}>
                      → {fileName(edge.target)}
                    </span>
                    <span
                      className={
                        cycleEdgeKeys.has(edgeKey(edge))
                          ? styles.relationTagIssue
                          : styles.relationTag
                      }
                    >
                      {cycleEdgeKeys.has(edgeKey(edge)) ? "순환 참조, " : ""}
                      {RELATION_LABELS[edge.relation]}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className={styles.hintLine}>
            선을 누르면 어떤 파일끼리 이어졌는지 보여줘요.
          </p>
        ))}

      {cycleFileIds.length > 0 && (
        <div className={styles.issueFiles}>
          <ul>
            {shownRows.map((id) => (
              <li key={id}>
                <button
                  type="button"
                  className={styles.fileRow}
                  onClick={() => onOpenFile(id)}
                >
                  <span>{id}</span>
                </button>
              </li>
            ))}
          </ul>
          <ShowMoreButton
            expanded={expanded}
            hiddenCount={cycleFileIds.length - shownRows.length}
            onToggle={() => setExpanded((open) => !open)}
          />
        </div>
      )}

      {showUnused &&
        unused.map((issue) => (
          <div key={issue.id} className={styles.issueFiles}>
            <p className={styles.folderHead}>
              {issue.folder || "루트"} <span>{issue.nodeIds.length}개</span>
            </p>
            <ul>
              {issue.nodeIds.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    className={styles.fileRow}
                    onClick={() => onOpenFile(id)}
                    title={id}
                  >
                    <span>{fileName(id)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
    </>
  );
}
