import { useEffect, useState } from "react";
import type { GitDashboard } from "../../shared/types/git";
import GitOverview from "./components/GitOverview";
import CommitHistory from "./components/CommitHistory";
import ChangedFiles from "./components/ChangedFiles";
import styles from "./GitPage.module.css";

type Props = { projectPath?: string };

function GitPage({ projectPath }: Props) {
  const [data, setData] = useState<GitDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectPath) {
      setLoading(false);
      return;
    }
    let active = true;
    setData(null);
    setLoading(true);
    setError("");
    window.devdesk.git.dashboard(projectPath).then(
      (result) => {
        if (active) {
          setData(result);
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

  if (loading)
    return (
      <main className={styles.page} role="status">
        Git 정보를 불러오는 중입니다.
      </main>
    );
  if (error)
    return (
      <main className={styles.page} role="alert">
        {error}
      </main>
    );
  if (!data?.info.isRepo || !projectPath)
    return (
      <main className={styles.page}>
        <section className={styles.panel} role="status">
          Git이 연결되어 있지 않습니다.
        </section>
      </main>
    );

  return (
    <main className={styles.page}>
      <GitOverview data={data} />
      <div className={styles.middleGrid}>
        <CommitHistory branch={data.info.branch} commits={data.commits} />
        <ChangedFiles projectPath={projectPath} files={data.files} />
      </div>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/activity.svg" alt="" />
          최근 커밋 활동
        </h2>
        {data.commits.length ? (
          data.commits.slice(0, 5).map((commit) => (
            <div className={styles.activityRow} key={commit.hash}>
              <span>⑂</span>
              <p title={commit.message}>
                {commit.author}: {commit.message}
              </p>
              <small>{new Date(commit.date).toLocaleDateString("ko-KR")}</small>
            </div>
          ))
        ) : (
          <p className={styles.empty}>커밋 기록이 없습니다.</p>
        )}
      </section>
    </main>
  );
}

export default GitPage;
