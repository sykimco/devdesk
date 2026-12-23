import styles from './App.module.css';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from './store';
import { fetchProjects } from '../features/projects/projectSlice';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../shared/sidebar/Sidebar';

/**
 * 사이드바를 접었는지. DB 가 아니라 localStorage 에 둔다.
 * DB 는 비동기라 펼쳐진 채로 한 번 그려졌다가 접혀서, 켤 때마다 깜빡인다.
 */
const SIDEBAR_KEY = "devdesk.sidebarOpen";

function App() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.localStorage.getItem(SIDEBAR_KEY) !== "false",
  );
  const dispatch = useDispatch<AppDispatch>();

  useEffect(()=> {
    void dispatch(fetchProjects());
  },[dispatch]);

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_KEY, String(sidebarOpen));
  }, [sidebarOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault();
        setSidebarOpen((open) => !open);
        return;
      }
      const canGoBack = (window.history.state?.idx ?? 0) > 0;
      if (event.altKey && event.key === 'ArrowLeft' && canGoBack) {
        event.preventDefault();
        navigate(-1);
      }
    };

    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, [navigate]);

  return (
    <div className={styles.windowShell}>
      <div className={styles.titleBarDrag} aria-hidden="true" />

      <div className={styles.appShell}>
        <Sidebar
          open={sidebarOpen}
          onToggle={() => setSidebarOpen((open) => !open)}
        />
        <main className={styles.mainPanel}>
          <div className={styles.pageContent}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
