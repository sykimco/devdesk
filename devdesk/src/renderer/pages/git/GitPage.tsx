import { useEffect, useState } from "react";
import type { GitOverview, GitStatus } from "../../shared/types/git";
import GitSummary from "./components/GitSummary";
import CommitHistory from "./components/CommitHistory";
import ChangedFiles from "./components/ChangedFiles";
import styles from "./GitPage.module.css";
import { LoadingState } from "../../shared/components/Spinner/Spinner";

type Props = { projectPath?: string };

function GitPage({ projectPath }: Props) {
  const [overview, setOverview] = useState<GitOverview | null>(null);
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!projectPath) {
      setLoading(false);
      return;
    }
    let active = true;
    setOverview(null);
    setStatus(null);
    setLoading(true);
    setError("");
    // 둘을 동시에 출발시키고 각자 도착하는 대로 그린다.
    // await 를 위아래로 쓰면 순서대로 돌아 오히려 느려진다.
    window.devdesk.git.overview(projectPath).then(
      (result) => {
        if (!active) return;
        setOverview(result);
        setLoading(false);
      },
      (reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof Error ? reason.message : "Git 정보를 불러오지 못했습니다.",
        );
        setLoading(false);
      },
    );

    // 변경 파일은 늦게 와도 커밋 목록을 막지 않는다. 실패해도 나머지는 그대로 둔다.
    window.devdesk.git.status(projectPath).then(
      (result) => {
        if (active) setStatus(result);
      },
      () => {
        // 변경 파일만 실패한다. 커밋 목록은 이미 그려져 있으므로 그대로 둔다.
        if (active) setStatus(null);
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
  if (!overview?.info.isRepo || !projectPath)
    return (
      <main className={styles.page}>
        <p className={styles.empty} role="status">
          이 폴더는 Git 저장소가 아닙니다.
        </p>
      </main>
    );

  return (
    <main className={styles.page}>
      <GitSummary overview={overview} status={status} />
      <ChangedFiles projectPath={projectPath} files={status?.files ?? null} />
      <CommitHistory
        commits={overview.commits}
        totalCommits={status?.totalCommits ?? overview.commits.length}
      />
    </main>
  );
}

export default GitPage;
