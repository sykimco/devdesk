import DashboardItem from "../../../../shared/components/DashboardItem/DashboardItem"
import DashboardPanel from "../../../../shared/components/DashboardPanel/DashboardPanel"

function ErrorInfoCard(){
    return(
        <div>
            <DashboardPanel title="Recent Error Logs">
                <DashboardItem title="cannot read properties of undefined">
                    <p>상태 : 해결함? 아님 아직임?</p>
                </DashboardItem>
            </DashboardPanel>
        </div>
    )
}

export default ErrorInfoCard