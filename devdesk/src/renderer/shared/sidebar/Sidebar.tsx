import styles from './Sidebar.module.css';
import { NavLink } from 'react-router-dom';
import { Icon } from '../components/ui';

const NAV_ITEMS = [
  { path: '/', icon: 'dashboard', label: 'Dashboard' },
  { icon: 'projects', label: 'Projects' },
  {path: '/projects', icon: 'projects', label: 'Ashen heaven'},
  {path:'/new-project',icon:'projects', label:'+ New Project'}
];

function Sidebar() {
  return (
    <nav className={styles.nav}>
      <div className={styles.div}>
        <span className={styles.label}>DevDesk</span>
        <span className={styles.label2}>v0.1</span>
      </div>
      <div className={styles.div2}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              [styles.navItem, isActive
                  ? styles.activeNavItem
                  : styles.inactiveNavItem].filter(Boolean).join(' ')
            }
          >
            <Icon name={item.icon} size={14} />
            <span className={styles.label3}>{item.label}</span>
          </NavLink>
        ))}
      </div>
      <div className={styles.div3}>
        <p className={styles.text}>No active session</p>
      </div>
    </nav>
  );
}

export default Sidebar;
