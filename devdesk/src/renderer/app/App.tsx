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
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <main className="flex flex-1 min-w-0 flex-col bg-[#09090b]">
        <div className="flex h-11 shrink-0 items-center gap-3 border-b border-[#1f1f24] px-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            disabled={!canGoBack}
            aria-label="뒤로가기"
            title="뒤로가기 (Alt + ←)"
            className="rounded px-2 py-1 font-mono text-lg leading-none text-zinc-400 hover:bg-[#18181b] hover:text-zinc-100 disabled:cursor-not-allowed disabled:text-zinc-700 disabled:hover:bg-transparent"
          >
            ←
          </button>
          <span className="font-mono text-[10px] text-zinc-600">{location.pathname}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default App;
