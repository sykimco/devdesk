import DashboardItem from "../../../../shared/components/DashboardItem/DashboardItem"
import DashboardPanel from "../../../../shared/components/DashboardPanel/DashboardPanel"
function TodoInfoCard() {
    return(
        <div>
              <DashboardPanel title="Recent TODOs">
                        <DashboardItem title ="SQLite">
                            <p>태그</p>
                            <p>진행상태 : 진행중?완료?</p>
                        </DashboardItem>
                    </DashboardPanel>
        </div>
    )
}

export default TodoInfoCard