import { createHashRouter } from 'react-router-dom'
import App from './App'
import DashboardPage from '../pages/dashboard/DashboardPage'

export const router = createHashRouter([
    {
        path: '/',
        element: <App/>,
        children: [
            {
                index:true,
                element: <DashboardPage/>
            }
        ]
    }
])