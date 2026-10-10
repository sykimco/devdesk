import styles from './App.module.css';
import { useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../shared/sidebar/Sidebar';

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const canGoBack = (window.history.state?.idx ?? 0) > 0;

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
    <div className={styles.div}>
      <Sidebar />
      <main className={styles.main}>
        <div className={styles.div2}>
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={!canGoBack}
            aria-label="뒤로가기"
            title="뒤로가기 (Alt + ←)"
            className={styles.button}
          >
            ←
          </button>
          <span className={styles.label}>{location.pathname}</span>
        </div>
        <div className={styles.div3}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default App;
