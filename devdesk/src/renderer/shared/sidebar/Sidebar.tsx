import styles from './Sidebar.module.css';
import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Icon } from '../components/ui';
import { PROJECTS } from '../data/mockData';

function Sidebar() {
  const [projectsOpen, setProjectsOpen] = useState(true);
  const { pathname } = useLocation();
  const isProjectRoute = pathname === '/projects' || pathname.startsWith('/projects/');

  return (
    <nav className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.brandName}>DevDesk</span>
        <span className={styles.version}>v0.1</span>
      </div>
      <div className={styles.navigation}>
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            [styles.navItem, isActive ? styles.activeNavItem : styles.inactiveNavItem].join(' ')
          }
        >
          <Icon name="dashboard" size={14} />
          <span className={styles.itemLabel}>Dashboard</span>
        </NavLink>

        <button
          type="button"
          aria-expanded={projectsOpen}
          aria-controls="sidebar-project-list"
          onClick={() => setProjectsOpen((open) => !open)}
          className={[
            styles.navItem,
            styles.projectToggle,
            isProjectRoute ? styles.activeNavItem : styles.inactiveNavItem,
          ].join(' ')}
        >
          <Icon name="projects" size={14} />
          <span className={styles.itemLabel}>Projects</span>
          <span className={styles.chevron} aria-hidden="true">
            <Icon name={projectsOpen ? 'chevronDown' : 'chevronRight'} size={12} />
          </span>
        </button>

        <div id="sidebar-project-list" className={styles.projectList} hidden={!projectsOpen}>
          {PROJECTS.map((project) => (
            <NavLink
              key={project.id}
              to={`/projects/${project.id}`}
              className={({ isActive }) =>
                [styles.navItem, styles.subNavItem, isActive ? styles.activeNavItem : styles.inactiveNavItem].join(' ')
              }
            >
              <Icon name="projects" size={14} />
              <span className={styles.itemLabel}>{project.name}</span>
            </NavLink>
          ))}
          <NavLink
            to="/projects/new"
            className={({ isActive }) =>
              [styles.navItem, styles.subNavItem, isActive ? styles.activeNavItem : styles.inactiveNavItem].join(' ')
            }
          >
            <Icon name="plus" size={14} />
            <span className={styles.itemLabel}>New Project</span>
          </NavLink>
        </div>
      </div>
      <div className={styles.sessionFooter}>
        <p className={styles.sessionStatus}>No active session</p>
      </div>
    </nav>
  );
}

export default Sidebar;
