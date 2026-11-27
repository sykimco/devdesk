import styles from "./Sidebar.module.css";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { NavLink, useLocation } from "react-router-dom";
import type { RootState } from "../../app/store";
import { getTodayElapsedMs } from "../../features/time-tracker/timeTracker";
import { Icon } from "../components/ui";

function Sidebar() {
  const projects = useSelector((state: RootState) => state.projects.items);
  const trackers = useSelector(
    (state: RootState) => state.timeTrackers.byProject,
  );
  const [now, setNow] = useState(() => Date.now());
  const activeProject = projects.find(
    (project) => trackers[project.id]?.startedAt != null,
  );
  const activeTimer = activeProject ? trackers[activeProject.id] : undefined;

  useEffect(() => {
    if (!activeTimer) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [activeTimer]);

  const elapsedSeconds = Math.floor(getTodayElapsedMs(activeTimer, now) / 1000);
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
    <nav className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandName}>DevDesk</span>
        <span className={styles.version}>v0.1</span>
      </div>
      <div className={styles.navigation}>
        <div className={styles.projectNavRow}>
          <NavLink
            to="/projects"
            onClick={() => setProjectsOpen(true)}
            className={[
              styles.navItem,
              styles.projectLink,
              isProjectRoute ? styles.activeNavItem : styles.inactiveNavItem,
            ].join(" ")}
          >
            <Icon name="projects" size={14} />
            <span className={styles.itemLabel}>Projects</span>
          </NavLink>

          <button
            type="button"
            aria-label={
              projectsOpen ? "프로젝트 목록 접기" : "프로젝트 목록 펼치기"
            }
            aria-expanded={projectsOpen}
            aria-controls="sidebar-project-list"
            onClick={() => setProjectsOpen((open) => !open)}
            className={styles.projectToggle}
          >
            <Icon
              name={projectsOpen ? "chevronDown" : "chevronRight"}
              size={12}
            />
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
              <Icon name="projects" size={14} />
              <span className={styles.itemLabel}>{project.name}</span>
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
    </nav>
  );
}

export default Sidebar;
