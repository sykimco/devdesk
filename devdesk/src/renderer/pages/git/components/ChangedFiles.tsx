import { useState } from "react";
import { mockDiff, mockFiles } from "../mockGitData";
import styles from "../GitPage.module.css";

function ChangedFiles() {
  const [view, setView] = useState<"changes" | "tree">("changes");
  const [selected, setSelected] = useState(mockFiles[0].path);
  const selectedFile = mockFiles.find((file) => file.path === selected);
  return (
    <section className={styles.panel}>
      <div className={styles.changeTabs}>
        <button
          className={view === "changes" ? styles.activeTab : undefined}
          onClick={() => setView("changes")}
        >
          변경된 파일 ({mockFiles.length})
        </button>
        <button
          className={view === "tree" ? styles.activeTab : undefined}
          onClick={() => setView("tree")}
        >
          파일 트리
        </button>
        <span>화면용 예시</span>
      </div>
      <div className={styles.fileLayout}>
        <div className={styles.fileList}>
          {view === "tree" && (
            <p className={styles.folderLabel}>⌄ src/game/battle/service</p>
          )}
          {mockFiles.map((file) => (
            <button
              key={file.path}
              onClick={() => setSelected(file.path)}
              className={
                file.path === selected ? styles.selectedFile : undefined
              }
            >
              <span className={styles.fileIcon}>▤</span>
              <span>{file.name}</span>
              <b
                className={
                  file.status === "A" ? styles.addedLabel : styles.modifiedLabel
                }
              >
                {file.status}
              </b>
            </button>
          ))}
        </div>
        <div className={styles.diffPanel}>
          <div className={styles.diffHeader}>
            <strong>▣ {selectedFile?.name}</strong>
            <span>{selectedFile?.status}</span>
          </div>
          <p className={styles.filePath}>{selectedFile?.path}</p>
          {selectedFile?.name === "BattleService.java" ? (
            <div className={styles.diffCode}>
              <p className={styles.diffMarker}>@@ -42,10 +42,14 @@</p>
              {mockDiff.map((line, index) => (
                <div className={styles[line.kind]} key={index}>
                  <span>{line.line}</span>
                  <code>{line.text}</code>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.empty}>
              이 파일의 Diff 예시는 준비되지 않았습니다.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default ChangedFiles;
