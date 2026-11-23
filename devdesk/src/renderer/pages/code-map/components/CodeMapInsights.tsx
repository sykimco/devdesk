import { useEffect, useState } from "react";
import type { CodeEdge, CodeNode } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";

type Props = {
  node: CodeNode | null;
  nodes: CodeNode[];
  edges: CodeEdge[];
  projectPath: string;
  onSelect: (id: string) => void;
};

function CodeMapInsights({ node, nodes, edges, projectPath, onSelect }: Props) {
  const [direction, setDirection] = useState<"incoming" | "outgoing">(
    "incoming",
  );
  const [preview, setPreview] = useState("");
  const [previewError, setPreviewError] = useState("");
  useEffect(() => {
    if (!node) {
      setPreview("");
      return;
    }
    let active = true;
    setPreview("불러오는 중...");
    setPreviewError("");
    window.devdesk.projects.codePreview(projectPath, node.path).then(
      (content) => {
        if (active) setPreview(content);
      },
      (reason: unknown) => {
        if (active)
          setPreviewError(
            reason instanceof Error
              ? reason.message
              : "파일을 읽지 못했습니다.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [projectPath, node?.path]);
  if (!node) return null;
  const related = edges
    .filter((edge) =>
      direction === "incoming"
        ? edge.target === node.id
        : edge.source === node.id,
    )
    .map((edge) =>
      nodes.find(
        (item) =>
          item.id === (direction === "incoming" ? edge.source : edge.target),
      ),
    )
    .filter((item): item is CodeNode => Boolean(item));
  const neighbors = edges
    .filter((edge) => edge.source === node.id || edge.target === node.id)
    .map((edge) =>
      nodes.find(
        (item) =>
          item.id === (edge.source === node.id ? edge.target : edge.source),
      ),
    )
    .filter((item): item is CodeNode => Boolean(item));
  return (
    <div className={styles.insights}>
      <section className={styles.panel}>
        <h2 className={styles.bottomTitle}>♧　의존성 분석</h2>
        <div className={styles.miniTabs}>
          <button
            className={
              direction === "incoming" ? styles.activeMiniTab : undefined
            }
            onClick={() => setDirection("incoming")}
          >
            들어오는 의존성
          </button>
          <button
            className={
              direction === "outgoing" ? styles.activeMiniTab : undefined
            }
            onClick={() => setDirection("outgoing")}
          >
            나가는 의존성
          </button>
        </div>
        {related.length ? (
          related.map((item) => (
            <button
              className={styles.relatedRow}
              key={item.id}
              onClick={() => onSelect(item.id)}
            >
              <span>▤　{item.name}</span>
              <small>{item.type}</small>
            </button>
          ))
        ) : (
          <p className={styles.empty}>연결된 노드가 없습니다.</p>
        )}
      </section>
      <section className={styles.panel}>
        <h2 className={styles.bottomTitle}>▱　관련 파일</h2>
        <div className={styles.miniTabs}>
          <span className={styles.activeMiniTab}>
            직접 연결 ({neighbors.length})
          </span>
        </div>
        {neighbors.map((item) => (
          <button
            className={styles.relatedRow}
            key={item.id}
            onClick={() => onSelect(item.id)}
          >
            <span>▤　{item.name}</span>
            <small>{item.type}</small>
          </button>
        ))}
      </section>
      <section className={styles.panel}>
        <h2 className={styles.bottomTitle}>▤　코드 미리보기</h2>
        <div className={styles.codePreview}>
          {previewError ? (
            <p role="alert">{previewError}</p>
          ) : (
            preview.split("\n").map((line, index) => (
              <div key={index}>
                <span>{index + 1}</span>
                <code>{line}</code>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default CodeMapInsights;
