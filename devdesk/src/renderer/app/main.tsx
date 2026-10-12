import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { Provider } from 'react-redux';
import { store } from './store';
import '../styles/index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('root 요소를 찾을 수 없습니다.');

createRoot(rootElement).render(
  <StrictMode>
    <Provider store={store}>
    <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);
