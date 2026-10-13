import { createHashRouter } from 'react-router-dom';
import App from './App';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ProjectsPage from '../pages/projects/ProjectsPage';
import ProjectDetailPage from '../pages/projects/ProjectDetailPage';
import NewProjectPage from '../pages/form/project/NewProjectPage';
import SessionsPage from '../pages/sessions/SessionsPage';
import CodeMapPage from '../pages/code-map/CodeMapPage';
import TodoPage from '../pages/todo/TodoPage';
import ErrorLogPage from '../pages/error-log/ErrorLogPage';
import SearchPage from '../pages/search/SearchPage';
import NewPlanPage from '../pages/plan/new-plan/NewPlanPage';

export const router = createHashRouter([{
  path: '/',
  element: <App />,
  children: [
    { index: true, element: <DashboardPage /> },
    { path: 'projects', element: <ProjectsPage /> },
    { path: 'projects/new', element: <NewProjectPage /> },
    { path: 'projects/:id', element: <ProjectDetailPage /> },
    { path: 'projects/:id/plan/new', element:<NewPlanPage/>},
    { path: 'sessions', element: <SessionsPage /> },
    { path: 'code-map', element: <CodeMapPage /> },
    { path: 'projects/:id/todo', element: <TodoPage /> },
    { path: 'error-log', element: <ErrorLogPage /> },
    { path: 'search', element: <SearchPage /> },
  ],
}]);
