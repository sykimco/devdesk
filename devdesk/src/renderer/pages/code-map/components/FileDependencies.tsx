import { useEffect, useMemo, useState } from "react";
import type { CodeEdge, CodeNode, EdgeRelation } from "../../../shared/types/models";
import styles from "../CodeMapPage.module.css";
import { InlineLoading } from "../../../shared/components/Spinner/Spinner";

export const RELATION_LABELS: Record<EdgeRelation, string> = {
  import: "import",
  type: "타입만",
  field: "필드 주입",
  constructor: "생성자 주입",
  implements: "구현",
  extends: "상속",
};

type Props = {
  node: CodeNode & { dynamicImportCount?: number };
  nodes: CodeNode[];
  edges: CodeEdge[];
  projectPath: string;
  onSelect: (id: string) => void;
};

type Related = { node: CodeNode; relation: EdgeRelation };

/** 고른 파일을 쓰는 곳과 이 파일이 쓰는 것, 그리고 코드 미리보기. */
function FileDependencies({ node, nodes, edges, projectPath, onSelect }: Props) {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [preview, setPreview] = useState("");
  const [previewError, setPreviewError] = useState("");
  const nodeById = useMemo(
    () => new Map(nodes.map((item) => [item.id, item])),
    [nodes],
  );
  const { usedBy, uses } = useMemo(() => {
    const related = (pick: (edge: CodeEdge) => string | null): Related[] =>
      edges
        .map((edge) => {
          const id = pick(edge);
          const other = id ? nodeById.get(id) : undefined;
          return other ? { node: other, relation: edge.relation } : null;
        })
        .filter((item): item is Related => item !== null)
        .sort((a, b) => a.node.path.localeCompare(b.node.path));
    return {
      usedBy: related((edge) => (edge.target === node.id ? edge.source : null)),
      uses: related((edge) => (edge.source === node.id ? edge.target : null)),
    };
  }, [edges, node.id, nodeById]);

  useEffect(() => {
    setPreviewOpen(false);
    setPreview("");
    setPreviewError("");
  }, [projectPath, node.path]);

  useEffect(() => {
    if (!previewOpen) return;
    let active = true;
    window.devdesk.projects.codePreview(projectPath, node.path).then(
      (content) => {
        if (active) setPreview(content);
      },
      (reason: unknown) => {
        if (active)
          setPreviewError(
            reason instanceof Error ? reason.message : "파일을 읽지 못했습니다.",
          );
      },
    );
    return () => {
      active = false;
    };
  }, [previewOpen, projectPath, node.path]);

  const renderList = (items: Related[], empty: string) =>
    items.length ? (
      <ul className={styles.relatedList}>
        {items.map((item) => (
          <li key={item.node.id}>
            <button
              type="button"
              className={styles.relatedRow}
              onClick={() => onSelect(item.node.id)}
              title={item.node.path}
            >
              <span className={styles.relatedName}>{item.node.name}</span>
              <span className={styles.relationTag}>{RELATION_LABELS[item.relation]}</span>
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <p className={styles.mutedLine}>{empty}</p>
    );

  return (
    <div className={styles.fileDetail}>
      <section className={styles.detailBlock}>
        <h3 className={styles.blockTitle}>
          이 파일을 쓰는 곳 <span>{usedBy.length}</span>
        </h3>
        {renderList(usedBy, "이 파일을 가져오는 파일이 없어요.")}
      </section>
      <section className={styles.detailBlock}>
        <h3 className={styles.blockTitle}>
          이 파일이 쓰는 것 <span>{uses.length}</span>
        </h3>
        {renderList(uses, "이 파일이 가져오는 프로젝트 파일이 없어요.")}
        {node.dynamicImportCount ? (
          <p className={styles.hintLine}>
            실행할 때 정해지는 import {node.dynamicImportCount}개는 여기에 나오지 않아요.
          </p>
        ) : null}
      </section>
      <section className={styles.detailBlock}>
        <button
          type="button"
          className={styles.textButton}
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
              <InlineLoading message="코드를 불러오는 중이에요" />
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default FileDependencies;
