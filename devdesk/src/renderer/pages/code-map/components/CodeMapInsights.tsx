import { useEffect, useMemo, useState } from "react";
import type { CodeEdge, CodeNode } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";

type Props = {
  node: CodeNode;
  nodes: CodeNode[];
  edges: CodeEdge[];
  projectPath: string;
  onSelect: (id: string) => void;
};

function CodeMapInsights({ node, nodes, edges, projectPath, onSelect }: Props) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [preview, setPreview] = useState("");
  const [previewError, setPreviewError] = useState("");
  const nodeById = useMemo(
    () => new Map(nodes.map((item) => [item.id, item])),
    [nodes],
  );
  const incoming = useMemo(
    () =>
      [
        ...new Set(
          edges
            .filter((edge) => edge.target === node.id)
            .map((edge) => edge.source),
        ),
      ]
        .map((id) => nodeById.get(id))
        .filter((item): item is CodeNode => Boolean(item)),
    [edges, node.id, nodeById],
  );
  const outgoing = useMemo(
    () =>
      [
        ...new Set(
          edges
            .filter((edge) => edge.source === node.id)
            .map((edge) => edge.target),
        ),
      ]
        .map((id) => nodeById.get(id))
        .filter((item): item is CodeNode => Boolean(item)),
    [edges, node.id, nodeById],
  );

  useEffect(() => {
    setPreviewOpen(false);
    setPreview("");
    setPreviewError("");
  }, [projectPath, node.path]);

  useEffect(() => {
    if (!previewOpen) return;
    let active = true;
    setPreview("");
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
  }, [previewOpen, projectPath, node.path]);

  const renderRelated = (items: CodeNode[], empty: string) =>
    items.length ? (
      items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={styles.relatedRow}
          onClick={() => onSelect(item.id)}
          title={item.path}
        >
          <span>▤ {item.name}</span>
          <small>{item.path}</small>
        </button>
      ))
    ) : (
      <p className={styles.empty}>{empty}</p>
    );

  return (
    <div className={styles.insights}>
      <section className={styles.relationSection}>
        <h3>
          들어오는 의존성 <span>{incoming.length}</span>
        </h3>
        <p>이 파일을 참조하는 파일</p>
        {renderRelated(incoming, "이 파일을 참조하는 파일이 없습니다.")}
      </section>
      <section className={styles.relationSection}>
        <h3>
          나가는 의존성 <span>{outgoing.length}</span>
        </h3>
        <p>이 파일이 참조하는 파일</p>
        {renderRelated(outgoing, "이 파일이 참조하는 파일이 없습니다.")}
      </section>
      <section className={styles.relationSection}>
        <button
          type="button"
          className={styles.previewToggle}
          onClick={() => setPreviewOpen((open) => !open)}
          aria-expanded={previewOpen}
        >
          코드 미리보기 {previewOpen ? "접기" : "열기"}
        </button>
        {previewOpen && (
          <div className={styles.codePreview}>
            {previewError ? (
              <p role="alert">{previewError}</p>
            ) : preview ? (
              <pre>
                <code>{preview}</code>
              </pre>
            ) : (
              <p>불러오는 중...</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default CodeMapInsights;
