import styles from './App.module.css';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from './store';
import { fetchProjects } from '../features/projects/projectSlice';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../shared/sidebar/Sidebar';

function App() {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  useEffect(()=> {
    void dispatch(fetchProjects());
  },[dispatch]);

  useEffect(() => {
    const handleBackShortcut = (event: KeyboardEvent) => {
      const canGoBack = (window.history.state?.idx ?? 0) > 0;
      if (event.altKey && event.key === 'ArrowLeft' && canGoBack) {
        event.preventDefault();
        navigate(-1);
      }
    };

    window.addEventListener('keydown', handleBackShortcut);
      return () => window.removeEventListener('keydown', handleBackShortcut);
  }, [navigate]);

  return (
    <div className={styles.appShell}>
      <Sidebar />
      <main className={styles.mainPanel}>
        <div className={styles.pageContent}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default App;
