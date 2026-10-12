import styles from './Sidebar.module.css';
import { useEffect,useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch,RootState } from '../../app/store';
import { fetchProjects } from '../../features/projects/projectSlice';
import { NavLink, useLocation } from 'react-router-dom';
import { Icon } from '../components/ui';

function Sidebar() {
  const dispatch = useDispatch<AppDispatch>();
  const projects = useSelector((state: RootState) => state.projects.items);

  const [projectsOpen, setProjectsOpen] = useState(true);
  const { pathname } = useLocation();
  const isProjectRoute = pathname === '/projects' || pathname.startsWith('/projects/');

  useEffect(() => {
    void dispatch(fetchProjects());
  },[dispatch]);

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

        <div className={styles.projectNavRow}>
          <NavLink
            to="/projects"
            onClick={() => setProjectsOpen(true)}
            className={[
              styles.navItem,
              styles.projectLink,
              isProjectRoute ? styles.activeNavItem : styles.inactiveNavItem,
            ].join(' ')}
          >
            <Icon name="projects" size={14} />
            <span className={styles.itemLabel}>Projects</span>
          </NavLink>

          <button
            type="button"
            aria-label={projectsOpen ? '프로젝트 목록 접기' : '프로젝트 목록 펼치기'}
            aria-expanded={projectsOpen}
            aria-controls="sidebar-project-list"
            onClick={() => setProjectsOpen((open) => !open)}
            className={styles.projectToggle}
          >
            <Icon name={projectsOpen ? 'chevronDown' : 'chevronRight'} size={12} />
          </button>
        </div>

        <div id="sidebar-project-list" className={styles.projectList} hidden={!projectsOpen}>
          {projects.map((project) => (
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
