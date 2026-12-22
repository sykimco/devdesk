import styles from "./Sidebar.module.css";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink, useLocation } from "react-router-dom";
import type { RootState } from "../../app/store";
import type { TimeTrackerSnapshot } from "../types/timeTracker";
import { Icon } from "../components/ui";

type Props = {
  open: boolean;
  onToggle: () => void;
};

function Sidebar({ open, onToggle }: Props) {
  const projects = useSelector((state: RootState) => state.projects.items);
  const [activeTimer, setActiveTimer] = useState<TimeTrackerSnapshot | null>(
    null,
  );
  const activeProject = projects.find(
    (project) => project.id === activeTimer?.projectId,
  );

  useEffect(() => {
    const refresh = () =>
      void window.devdesk.timeTracker
        .active()
        .then(setActiveTimer)
        .catch(() => setActiveTimer(null));
    refresh();
    const interval = window.setInterval(refresh, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const elapsedSeconds = activeTimer?.totalSeconds ?? 0;
  const elapsedLabel = [
    Math.floor(elapsedSeconds / 3600),
    Math.floor((elapsedSeconds % 3600) / 60),
    elapsedSeconds % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

  const [projectsOpen, setProjectsOpen] = useState(true);
  const { pathname } = useLocation();
  const isProjectRoute =
    pathname === "/projects" || pathname.startsWith("/projects/");

  return (
    <nav className={open ? styles.sidebar : styles.sidebarClosed}>
      {open ? (
        <div className={styles.brand}>
          <Link to="/" className={styles.brandName}>
            DevDesk
          </Link>
          <span className={styles.version}>v0.1</span>
          <button
            type="button"
            className={styles.toggleButton}
            onClick={onToggle}
            aria-label="사이드바 접기"
            title="사이드바 접기 (Ctrl+B)"
          >
            <Icon name="chevronLeft" size={14} />
          </button>
        </div>
      ) : (
        <div className={styles.rail}>
          <button
            type="button"
            className={styles.toggleButton}
            onClick={onToggle}
            aria-label="사이드바 펴기"
            title="사이드바 펴기 (Ctrl+B)"
          >
            <Icon name="chevronRight" size={14} />
          </button>
          {/* 접혀 있어도 작업 중인지는 알아야 한다. */}
          {activeProject && (
            <span
              className={styles.activeDot}
              role="img"
              aria-label={`${activeProject.name} 작업 중 ${elapsedLabel}`}
              title={`${activeProject.name} 작업 중 ${elapsedLabel}`}
            />
          )}
        </div>
      )}
      {open && (
      <div className={styles.navigation}>
        <div className={styles.projectNavRow}>
          <button
            type="button"
            aria-expanded={projectsOpen}
            aria-controls="sidebar-project-list"
            onClick={() => setProjectsOpen((open) => !open)}
            className={[
              styles.navItem,
              styles.projectToggle,
              isProjectRoute ? styles.activeNavItem : styles.inactiveNavItem,
            ].join(" ")}
          >
            <Icon name="folderGroup" size={14} />
            <span className={styles.itemLabel}>Projects</span>
            <span className={styles.chevron}>
              <Icon name={projectsOpen ? "chevronDown" : "chevronRight"} size={12} />
            </span>
          </button>
        </div>

        <div
          id="sidebar-project-list"
          className={styles.projectList}
          hidden={!projectsOpen}
        >
          {projects.map((project) => (
            <NavLink
              key={project.id}
              to={`/projects/${project.id}`}
              className={({ isActive }) =>
                [
                  styles.navItem,
                  styles.subNavItem,
                  isActive ? styles.activeNavItem : styles.inactiveNavItem,
                ].join(" ")
              }
            >
              <Icon name="folder" size={14} />
              <span className={`${styles.itemLabel} ${styles.projectName}`}>
                {project.name}
              </span>
              {/* 어느 프로젝트가 도는지 목록에서 바로 보인다. 아래 footer 의 점과 같은 뜻이다. */}
              {activeTimer?.projectId === project.id && (
                <span
                  className={`${styles.activeDot} ${styles.dotInRow}`}
                  role="img"
                  aria-label="작업 중"
                />
              )}
            </NavLink>
          ))}
          <NavLink
            to="/projects/new"
            className={({ isActive }) =>
              [
                styles.navItem,
                styles.subNavItem,
                isActive ? styles.activeNavItem : styles.inactiveNavItem,
              ].join(" ")
            }
          >
            <Icon name="plus" size={14} />
            <span className={styles.itemLabel}>New Project</span>
          </NavLink>
        </div>
      </div>
      )}
      {open && (
      <div className={styles.sessionFooter}>
        {activeProject ? (
          <div className={styles.activeTracker}>
            <span className={styles.activeDot} />
            <div>
              <strong>{activeProject.name} 작업 중</strong>
              <span>{elapsedLabel}</span>
            </div>
          </div>
        ) : (
          <p className={styles.sessionStatus}>No active tracking</p>
        )}
      </div>
      )}
    </nav>
  );
}

export default Sidebar;
