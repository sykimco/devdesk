import DashboardItem from "../../shared/components/DashboardItem/DashboardItem"
import DashboardPanel from "../../shared/components/DashboardPanel/DashboardPanel"
import ErrorInfoCard from "./components/ErrorInfoCard/ErrorInfoCard"
import ProjectProgressCard from "./components/ProjectProgressCard/ProjectProgressCard"
import StatCard from "./components/StatCard/StatCard"
import TodoInfoCard from "./components/TodoInfoCard/TodoInfoCard"

function DashboardPage() {
   const menu = [
    {
        title: "ACTIVE PROJECT",
        value: 6,
        content : "2 pause"
    },
    {
        title: "ACTIVE PROJECT",
        value: 6,
        content : "2 pause"
    },
    {
        title: "ACTIVE PROJECT",
        value: 6,
        content : "2 pause"
    }
   ]
    
    return(
        <div>
            <div>
                <h2>Dashboard</h2>
                <p>Monday, september 22, 2026 - good mornig</p>

                <div>
                    {menu.map((item)=>(
                        <StatCard
                        title = {item.title}
                        value = {item.value}
                        content= {item.content} />
                    ))}
                </div>

                <div>
                  <TodoInfoCard/>
                  <ErrorInfoCard/>
                  <ProjectProgressCard/>
                </div>
            </div>
        </div>
    )
}

export default DashboardPage