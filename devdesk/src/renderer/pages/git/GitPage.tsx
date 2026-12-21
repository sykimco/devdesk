import { useEffect, useState } from "react";
import type { GitDashboard } from "../../shared/types/git";
import GitSummary from "./components/GitSummary";
import CommitHistory from "./components/CommitHistory";
import ChangedFiles from "./components/ChangedFiles";
import styles from "./GitPage.module.css";
import { LoadingState } from "../../shared/components/Spinner/Spinner";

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
      <main className={styles.page}>
        <LoadingState message="Git 정보를 불러오는 중이에요" />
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
        <p className={styles.empty} role="status">
          이 폴더는 Git 저장소가 아닙니다.
        </p>
      </main>
    );

  return (
    <main className={styles.page}>
      <GitSummary data={data} />
      <ChangedFiles projectPath={projectPath} files={data.files} />
      <CommitHistory commits={data.commits} totalCommits={data.totalCommits} />
    </main>
  );
}

export default GitPage;
