import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { router } from './router'
import { RouterProvider } from 'react-router-dom'
import '../index.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
    throw new Error('root 요소를 찾을 수 없습니다.')
}

createRoot(rootElement).render(
    <StrictMode>
        <RouterProvider router={router}/>
    </StrictMode>
)
