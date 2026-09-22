import { createHashRouter } from 'react-router-dom'
import App from './App'
import DashboardPage from '../pages/dashboard/DashboardPage'
import ProjectsPage from '../pages/projects/ProjectsPage'
import TodoPage from '../pages/todo/TodoPage'
import ApiNotes from '../pages/api-notes/ApiNotes'
import ErrorLogPage from '../pages/error-log/ErrorLogPage'
import SearchPage from '../pages/search/SearchPage'

export const router = createHashRouter([
    {
        path: '/',
        element: <App/>,
        children: [
            {
                index:true,
                element: <DashboardPage/>
            },
            {
                path:'/project',
                element: <ProjectsPage/>
            },
            {
                path:'/todo',
                element: <TodoPage/>
            },
            {
                path:'/api-note',
                element: <ApiNotes/>
            },
            {
                path:'/error-log',
                element: <ErrorLogPage/>
            },
            {
                path:'/search',
                element: <SearchPage/>
            }
        ]
    }
])