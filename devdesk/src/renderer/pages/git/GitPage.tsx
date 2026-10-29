import { useEffect, useState } from "react";
import type { GitInfo } from "../../shared/types/git";
import GitOverview from "./components/GitOverview";
import CommitHistory from "./components/CommitHistory";
import ChangedFiles from "./components/ChangedFiles";
import styles from "./GitPage.module.css";

type Props = { projectPath?: string };

function GitPage({ projectPath }: Props) {
  const [info, setInfo] = useState<GitInfo | null>(null);
  const [loading, setLoading] = useState(Boolean(projectPath));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectPath) {
      setInfo(null);
      setLoading(false);
      return;
    }
    let active = true;
    setInfo(null);
    setLoading(true);
    setError(null);
    window.devdesk.git.inspect(projectPath).then(
      (result) => {
        if (active) {
          setInfo(result);
          setLoading(false);
        }
      },
      (reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "Git 정보를 불러오지 못했습니다.",
          );
          setLoading(false);
        }
      },
    );
    return () => {
      active = false;
    };
  }, [projectPath]);

  return (
    <main className={styles.page}>
      <GitOverview info={info} loading={loading} error={error} />
      <div className={styles.middleGrid}>
        <CommitHistory branch={info?.branch ?? null} />
        <ChangedFiles />
      </div>
      <div className={styles.bottomGrid}>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>
            <img src="/icons/git/activity.svg" alt="" /> 최근 활동
          </h2>
          <div className={styles.activityRow}>
            <span>⇧</span>
            <p>sykim 님이 2개의 커밋을 푸시했습니다.</p>
            <small>3일 전</small>
          </div>
          <div className={styles.activityRow}>
            <span>♧</span>
            <p>feat/battle-status 브랜치를 생성했습니다.</p>
            <small>5일 전</small>
          </div>
        </section>
        <section className={styles.panel}>
          <h2 className={styles.panelTitle}>
            <img src="/icons/git/branch.svg" alt="" /> Pull Request{" "}
            <button
              disabled
              className={styles.smallButton}
              title="PR 생성은 아직 연결되지 않았습니다."
            >
              새 PR 생성
            </button>
          </h2>
          <div className={styles.prRow}>
            <span>⑂</span>
            <strong>전투 밸런스 조정</strong>
            <em>merged</em>
            <small>#12 · 3일 전 · 2개의 커밋</small>
          </div>
          <div className={styles.prRow}>
            <span>⑂</span>
            <strong>상태 이상 시스템 리팩토링</strong>
            <em>open</em>
            <small>#11 · 1주 전 · 5개의 커밋</small>
          </div>
        </section>
      </div>
      <p className={styles.mockNote}>
        브랜치와 원격 주소만 현재 저장소에서 조회합니다. 커밋, 변경 파일, 통계,
        활동 및 PR은 화면용 목업입니다.
      </p>
    </main>
  );
}

export default GitPage;
