import styles from './App.module.css';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from './store';
import { fetchProjects } from '../features/projects/projectSlice';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../shared/sidebar/Sidebar';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();

  const canGoBack = (window.history.state?.idx ?? 0) > 0;

  useEffect(()=> {
    void dispatch(fetchProjects());
  },[dispatch]);

  useEffect(() => {
    const handleBackShortcut = (event: KeyboardEvent) => {
      if (event.altKey && event.key === 'ArrowLeft' && canGoBack) {
        event.preventDefault();
        navigate(-1);
      }
    };

    window.addEventListener('keydown', handleBackShortcut);
      return () => window.removeEventListener('keydown', handleBackShortcut);
  }, [canGoBack, navigate]);

  return (
    <div className={styles.appShell}>
      <Sidebar />
      <main className={styles.mainPanel}>
        <div className={styles.toolbar}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={!canGoBack}
            aria-label="뒤로가기"
            title="뒤로가기 (Alt + ←)"
            className={styles.backButton}
          >
            ←
          </button>
          
          <span className={styles.currentPath}>{location.pathname}</span>
        </div>
        
        <div className={styles.pageContent}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default App;
