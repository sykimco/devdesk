import type { GitDashboard } from "../../../shared/types/git";
import styles from "../GitPage.module.css";

function remoteLink(remoteUrl: string | null) {
  if (!remoteUrl) return null;
  if (/^https?:\/\//.test(remoteUrl)) return remoteUrl.replace(/\.git$/, "");
  const ssh = /^git@([^:]+):(.+)$/.exec(remoteUrl);
  return ssh ? `https://${ssh[1]}/${ssh[2].replace(/\.git$/, "")}` : null;
}

function GitOverview({ data }: { data: GitDashboard }) {
  const { info, files, commitDates } = data;
  const link = remoteLink(info.remoteUrl);
  const counts = new Map<string, number>();
  commitDates.forEach((date) => counts.set(date, (counts.get(date) ?? 0) + 1));
  const days = Array.from({ length: 84 }, (_, index) => {
    const day = new Date();
    day.setDate(day.getDate() - 83 + index);
    return day.toLocaleDateString("en-CA");
  });

  return (
    <div className={styles.topGrid}>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/branch.svg" alt="" />
          현재 브랜치
        </h2>
        <div className={styles.branchName}>
          {info.branch ?? "브랜치 정보 없음"}
          <span className={styles.greenBadge}>작업 중</span>
        </div>
        <p className={styles.subtle}>{info.root}</p>
        <div className={styles.branchFacts}>
          <span>
            {data.ahead === null ? "추적 브랜치 없음" : `▲ ${data.ahead} ahead`}
          </span>
          {data.behind !== null && <span>↓ {data.behind} behind</span>}
          <span>▣ {files.length} 변경된 파일</span>
        </div>
      </section>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/repo.svg" alt="" />
          원격 저장소
        </h2>
        <p className={styles.remoteName}>
          {info.remoteUrl ?? "원격 저장소가 연결되지 않았습니다."}
        </p>
        {link && (
          <a
            className={styles.outlineButton}
            href={link}
            target="_blank"
            rel="noreferrer"
          >
            원격 저장소 열기 ↗
          </a>
        )}
      </section>
      <section className={styles.panel}>
        <h2 className={styles.panelTitle}>
          <img src="/icons/git/stats.svg" alt="" />
          저장소 통계
        </h2>
        <div className={styles.repoStats}>
          <div>
            <strong>{data.totalCommits}</strong>
            <small>전체 커밋</small>
          </div>
          <div>
            <strong>{data.branchCount}</strong>
            <small>로컬 브랜치</small>
          </div>
          <div>
            <strong>{data.contributorCount}</strong>
            <small>기여자</small>
          </div>
          <div>
            <strong>{files.length}</strong>
            <small>변경 파일</small>
          </div>
        </div>
        <p className={styles.subtle}>최근 12주 커밋 활동</p>
        <div className={styles.heatmap} aria-label="최근 12주 커밋 활동">
          {days.map((date) => (
            <span
              key={date}
              title={`${date}: ${counts.get(date) ?? 0}개 커밋`}
              className={styles[`heat${Math.min(counts.get(date) ?? 0, 4)}`]}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default GitOverview;
