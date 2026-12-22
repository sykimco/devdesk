import { useEffect, useMemo, useState } from "react";
import type {
  ProjectRecord,
} from "../../../main/database/projectRepository";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import type { GitOverview, GitStatus } from "../../shared/types/git";
import { InlineLoading } from "../../shared/components/Spinner/Spinner";
import { EmptyState } from "../../shared/components/ui";
import { formatDuration } from "../../shared/utils/formatDuration";
import {
  dailyTotals,
  monthDateKeys,
  tickLabel,
  toDateKey,
} from "../../shared/utils/monthStats";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../app/store";
import { fetchPlan } from "../../features/plans/planSlice";
import type { PlanItem } from "../../shared/types/plan";
import styles from "./OverviewPage.module.css";

const MAX_FILES = 6;

type OverviewProps = {
  project: ProjectRecord;
};

type OverviewData = {
  workTimes: DailyWorkTime[];
};

/** Git porcelain 상태 코드에서 한 글자 표식을 만든다. */
function changeMark(status: string): { mark: string; tone: string } {
  const code = status.trim();
  if (code.startsWith("?")) return { mark: "?", tone: styles.toneMuted };
  if (code.includes("A")) return { mark: "A", tone: styles.toneAdded };
  if (code.includes("D")) return { mark: "D", tone: styles.toneDeleted };
  if (code.includes("R")) return { mark: "R", tone: styles.toneRenamed };
  return { mark: "M", tone: styles.toneModified };
}

/** 오늘 기준으로 며칠 전인지 센다. */
function daysAgo(dateKey: string, today: string): string {
  if (dateKey === today) return "Today";
  const diff = Math.round(
    (new Date(today).getTime() - new Date(dateKey).getTime()) / 86400000,
  );
  return diff === 1 ? "Yesterday" : `${diff} days nago`;
}

function OverviewPage({ project }: OverviewProps) {
  const dispatch = useDispatch<AppDispatch>();
  const plan = useSelector(
    (state:RootState) => state.plans.byProject[project.id],
  );
  const [data, setData] = useState<OverviewData>({ workTimes: [] });
  const [git, setGit] = useState<GitOverview | null>(null);
  // git status 는 작업 폴더 전체를 훑어 느리다. 따로 받아 나머지를 막지 않는다.
  const [gitStatus, setGitStatus] = useState<GitStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    void dispatch(fetchPlan(project.id));

    window.devdesk.timeTracker
      .list(project.id)
      .then((workTimes) => {
        if (cancelled) return;
        setData({ workTimes });
        setLoadError(null);
      })
      .catch(() => {
        if (!cancelled) setLoadError("작업 시간을 불러오지 못했습니다.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [dispatch, project.id]);

  // Git 은 디스크를 읽으므로 따로 둔다. 실패해도 나머지는 보여준다.
  useEffect(() => {
    let cancelled = false;
    setGit(null);
    setGitStatus(null);
    window.devdesk.git
      .overview(project.projectPath)
      .then((result) => {
        if (!cancelled) setGit(result);
      })
      .catch(() => {
        if (!cancelled) setGit(null);
      });
    window.devdesk.git
      .status(project.projectPath)
      .then((result) => {
        if (!cancelled) setGitStatus(result);
      })
      .catch(() => {
        if (!cancelled) setGitStatus(null);
      });
    return () => {
      cancelled = true;
    };
  }, [project.projectPath]);

  const today = toDateKey(new Date());
  const dateKeys = useMemo(() => monthDateKeys(), []);
  const monthPrefix = today.slice(0, 7);

  const planItems: PlanItem[] = plan?.data?.items ?? [];
  const totalCount = planItems.length;
  const doneCount = planItems.filter(
    (item) => item.status === "completed",
  ).length;
  const percent =
    totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : null;

  const totalSeconds = data.workTimes.reduce(
    (total, work) => total + work.totalSeconds,
    0,
  );
  const trackedDays = data.workTimes.filter(
    (work) => work.totalSeconds > 0,
  ).length;
  const lastWork = [...data.workTimes]
    .filter((work) => work.totalSeconds > 0)
    .sort((left, right) => right.workDate.localeCompare(left.workDate))[0];

  const daily = useMemo(
    () =>
      dailyTotals(
        data.workTimes.map((work) => ({
          projectId: project.id,
          projectName: project.name,
          workDate: work.workDate,
          totalSeconds: work.totalSeconds,
        })),
        dateKeys,
      ),
    [data.workTimes, dateKeys, project.id, project.name],
  );
  const maxDaily = Math.max(1, ...daily.map((day) => day.totalSeconds));
  const monthSeconds = daily.reduce(
    (total, day) => total + day.totalSeconds,
    0,
  );
  const monthLabel = `${Number(monthPrefix.slice(5, 7))}월`;

  if (loadError) {
    return (
      <main className={styles.overview}>
        <EmptyState message={loadError} />
      </main>
    );
  }

  return (
    <main className={styles.overview}>
      <div className={styles.statRow}>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Plan progress</p>
          <p className={styles.statValue}>
            {percent === null ? "—" : percent}
            {percent !== null && <span className={styles.statUnit}>%</span>}
          </p>
          <p className={styles.statSub}>
            {plan?.status === "failed" && !plan.data
              ? "계획을 불러오지 못했습니다."
              : !plan || (plan.status === "loading" && !plan.data)
                ? "계획을 불러오는 중..."
                : totalCount === 0
                  ? "등록된 핵심 기능이 없습니다."
                  : `${doneCount} / ${totalCount}개 핵심 기능 완료`}
          </p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Tracked</p>
          <p className={styles.statValue}>
            {loading ? "—" : formatDuration(totalSeconds)}
          </p>
          <p className={styles.statSub}>
            {loading ? "확인 중" : `${trackedDays} days`}
          </p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Branch</p>
          <p className={styles.statValue}>
            {git?.info.isRepo ? (git.info.branch ?? "detached") : "—"}
          </p>
          <p className={styles.statSub}>
            {!git?.info.isRepo
              ? "Git 저장소 아님"
              : gitStatus
                ? `${gitStatus.totalCommits} commits`
                : "확인 중"}
          </p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Last worked</p>
          <p className={styles.statValue}>
            {lastWork ? daysAgo(lastWork.workDate, today) : "—"}
          </p>
          <p className={styles.statSub}>{lastWork?.workDate ?? "기록 없음"}</p>
        </div>
      </div>

      <section className={styles.block}>
        <div className={styles.blockHead}>
          <h2 className={styles.blockTitle}>Recent activity</h2>
          <span className={styles.blockMeta}>
            {monthLabel} / {formatDuration(monthSeconds)}
          </span>
        </div>
        {monthSeconds === 0 ? (
          <EmptyState
            message="이번 달 측정한 작업 시간이 없습니다."
            hint="Start Tracking 을 누르면 여기에 표시됩니다."
          />
        ) : (
          <>
            <div
              className={styles.bars}
              role="img"
              aria-label={`${monthLabel} 일자별 작업 시간. 합계 ${formatDuration(monthSeconds)}.`}
            >
              {daily.map((day) => {
                const isFuture = day.workDate > today;
                const barClass = isFuture
                  ? styles.barFuture
                  : day.workDate === today && day.totalSeconds > 0
                    ? styles.barToday
                    : day.totalSeconds > 0
                      ? styles.bar
                      : styles.barEmpty;
                return (
                  <div
                    key={day.workDate}
                    className={barClass}
                    style={{
                      height: `${Math.max(6, (day.totalSeconds / maxDaily) * 100)}%`,
                    }}
                  />
                );
              })}
            </div>
            <div className={styles.ticks} aria-hidden="true">
              {daily.map((day, index) => (
                <span
                  key={day.workDate}
                  className={
                    day.workDate === today ? styles.tickToday : styles.tick
                  }
                >
                  {tickLabel(index + 1, daily.length)}
                </span>
              ))}
            </div>
          </>
        )}
      </section>

      <section className={styles.blockLast}>
        <div className={styles.blockHead}>
          <h2 className={styles.blockTitle}>Uncommitted changes</h2>
          <span className={styles.blockMeta}>
            {gitStatus ? `${gitStatus.files.length} files` : "확인 중"}
          </span>
        </div>
        {git?.info.isRepo === false ? (
          <EmptyState message="Git 저장소가 아닙니다." />
        ) : gitStatus === null ? (
          <InlineLoading message="변경 파일을 확인하는 중이에요" />
        ) : gitStatus.files.length === 0 ? (
          <EmptyState message="커밋하지 않은 변경이 없습니다." />
        ) : (
          <ul className={styles.fileList}>
            {gitStatus.files.slice(0, MAX_FILES).map((file) => {
              const { mark, tone } = changeMark(file.status);
              return (
                <li key={file.path} className={styles.fileItem}>
                  <span className={`${styles.fileMark} ${tone}`}>{mark}</span>
                  <span className={styles.filePath}>{file.path}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

export default OverviewPage;
