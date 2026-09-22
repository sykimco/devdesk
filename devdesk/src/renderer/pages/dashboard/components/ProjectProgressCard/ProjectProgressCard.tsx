import DashboardItem from "../../../../shared/components/DashboardItem/DashboardItem"
import DashboardPanel from "../../../../shared/components/DashboardPanel/DashboardPanel"

function ProjectProgressCard() {
    return(
        <DashboardPanel title="Project Progress">
            <DashboardItem title="DevDesk" itemIcon="진행중? 멈춤? 완료함?">
                
                <p>기술스택들</p>
                <p>진행률</p>
            </DashboardItem>
        </DashboardPanel>
    )
}

export default ProjectProgressCard