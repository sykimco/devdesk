import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import styles from "./DashboardPage.module.css";
import type { TodoRecord } from "../../../main/database/projectRepository";
import type { DailyWorkTime } from "../../shared/types/timeTracker";
import { EmptyState, Icon } from "../../shared/components/ui";
import ProjectProgressSection from "./components/ProjectProgressSection";
import TodayCard from "./components/TodayCard";
import MonthSection from "./components/MonthSection";
import {
  activeDayCount,
  dailyTotals,
  elapsedDayCount,
  monthDateKeys,
  toDateKey,
  type WorkEntry,
} from "../../shared/utils/monthStats";
import { InlineLoading } from "../../shared/components/Spinner/Spinner";

type DashboardData = {
  todos: TodoRecord[];
  workEntries: WorkEntry[];
};

const EMPTY_DATA: DashboardData = { todos: [], workEntries: [] };

async function loadDashboardData(): Promise<DashboardData> {
  const projects = await window.devdesk.projects.list();
  const perProject = await Promise.all(
    projects.map(async (project) => {
      const [todos, workTimes] = await Promise.all([
        window.devdesk.todos.list(project.id),
        window.devdesk.timeTracker.list(project.id),
      ]);
      return { project, todos, workTimes };
    }),
  );

  return {
    todos: perProject.flatMap((item) => item.todos),
    workEntries: perProject.flatMap(({ project, workTimes }) =>
      workTimes.map((work: DailyWorkTime) => ({
        projectId: project.id,
        projectName: project.name,
        workDate: work.workDate,
        totalSeconds: work.totalSeconds,
      })),
    ),
  };
}

function DashboardPage() {
  const navigate = useNavigate();
  const projects = useSelector((state: RootState) => state.projects.items);
  const [data, setData] = useState<DashboardData>(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [goalMinutes, setGoalMinutes] = useState(240);
  const [trackingProjectId, setTrackingProjectId] = useState<string | null>(
    null,
  );
  const [collapsed, setCollapsed] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    // 곁들이 값(목표, 측정 중, 접은 섹션)이 실패해도 기록은 그대로 보여준다.
    // allSettled 가 아니면 그중 하나만 실패해도 화면 전체가 빈 것처럼 보인다.
    void Promise.allSettled([
      loadDashboardData(),
      window.devdesk.settings.getDailyGoal(),
      window.devdesk.timeTracker.active(),
      window.devdesk.settings.getCollapsedSections(),
    ])
      .then(([loaded, goal, active, collapsedSections]) => {
        if (cancelled) return;
        if (loaded.status === "fulfilled") {
          setData(loaded.value);
          setLoadError(null);
        } else {
          setLoadError("프로젝트 정보를 불러오지 못했습니다.");
        }
        if (goal.status === "fulfilled") setGoalMinutes(goal.value);
        if (active.status === "fulfilled")
          setTrackingProjectId(
            active.value?.isRunning ? active.value.projectId : null,
          );
        if (collapsedSections.status === "fulfilled")
          setCollapsed(collapsedSections.value);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const orderedProjects = useMemo(
    () =>
      [...projects].sort((left, right) => {
        if (left.pinnedAt && right.pinnedAt) {
          return left.pinnedAt.localeCompare(right.pinnedAt);
        }
        return Number(Boolean(right.pinnedAt)) - Number(Boolean(left.pinnedAt));
      }),
    [projects],
  );

  const { workEntries } = data;

  const today = toDateKey(new Date());
  const monthPrefix = today.slice(0, 7);
  const dateKeys = useMemo(() => monthDateKeys(), []);
  const daily = useMemo(
    () => dailyTotals(workEntries, dateKeys),
    [workEntries, dateKeys],
  );
  const monthEntries = useMemo(
    () => workEntries.filter((entry) => entry.workDate.startsWith(monthPrefix)),
    [workEntries, monthPrefix],
  );
  const monthSeconds = monthEntries.reduce(
    (total, entry) => total + entry.totalSeconds,
    0,
  );

  /** 접은 섹션은 저장해 둔다. 켤 때마다 다시 접지 않아도 되게. */
  const toggleSection = useCallback((section: string) => {
    setCollapsed((current) => {
      const next = current.includes(section)
        ? current.filter((item) => item !== section)
        : [...current, section];
      // 저장에 실패해도 접고 펴는 동작은 그대로 둔다. 다음에 켤 때만 복원되지 않는다.
      void window.devdesk.settings.setCollapsedSections(next).catch(() => {
        console.error("접은 섹션을 저장하지 못했습니다.");
      });
      return next;
    });
  }, []);

  // 하루 목표가 앱 전체 기준이므로 오늘 작업 시간도 모든 프로젝트를 합한다.
  const todaySeconds = workEntries
    .filter((entry) => entry.workDate === today)
    .reduce((total, entry) => total + entry.totalSeconds, 0);

  const saveGoal = useCallback(async (minutes: number) => {
    await window.devdesk.settings.setDailyGoal(minutes);
    setGoalMinutes(minutes);
  }, []);

  const dateLabel = new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "long",
  }).format(new Date());

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <div>
          <p className={styles.dateSummary}>
            {dateLabel} / {orderedProjects.length} projects
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/projects/new")}
          className={styles.newProjectButton}
        >
          <Icon name="plus" size={13} /> New Project
        </button>
      </header>

      {loading && <InlineLoading message="대시보드를 불러오는 중이에요" />}

      {loadError ? (
        <div role="alert">
          <EmptyState
            message={loadError}
            hint="앱을 다시 시작하면 해결되는 경우가 많아요."
          />
        </div>
      ) : (
        !loading && (
          <>
            <TodayCard
              todaySeconds={todaySeconds}
              goalMinutes={goalMinutes}
              collapsed={collapsed.includes("today")}
              onToggle={() => toggleSection("today")}
              onSaveGoal={saveGoal}
            />

            <ProjectProgressSection
              projects={orderedProjects}
              todos={data.todos}
              trackingProjectId={trackingProjectId}
              collapsed={collapsed.includes("projects")}
              onToggle={() => toggleSection("projects")}
              onOpenProject={(projectId) => navigate(`/projects/${projectId}`)}
            />

            <MonthSection
              daily={daily}
              monthEntries={monthEntries}
              activeDays={activeDayCount(workEntries, monthPrefix)}
              elapsedDays={elapsedDayCount()}
              monthSeconds={monthSeconds}
              todayKey={today}
              collapsed={collapsed.includes("month")}
              onToggle={() => toggleSection("month")}
            />
          </>
        )
      )}
    </div>
  );
}

export default DashboardPage;
