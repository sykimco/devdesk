import Sidebar from "../shared/sidebar/Sidebar"
import { Outlet } from "react-router-dom"

function App() {
    return (
        <div className="app-layout">
            <Sidebar/>
            <main className="main-content">
                <Outlet/>
            </main>
        </div>
        
    )
}

export default App