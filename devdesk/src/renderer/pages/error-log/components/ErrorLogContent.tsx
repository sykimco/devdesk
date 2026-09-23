import React from 'react'
import DashboardPanel from '../../../shared/components/DashboardPanel/DashboardPanel'
import DashboardItem from '../../../shared/components/DashboardItem/DashboardItem'

function ErrorLogContent() {
  return (
    <div>
        <div>
            <p>태그들</p>
            <p>날짜</p>
        </div>

        <p>제목</p>

        <div>
            <DashboardPanel title="변경사항">
                <DashboardItem>
                    내용
                </DashboardItem>
            </DashboardPanel>

            <DashboardPanel title="원인">
                <DashboardItem>
                    내용
                </DashboardItem>
            </DashboardPanel>

            <DashboardPanel title="해결방법">
                <DashboardItem>
                    내용
                </DashboardItem>
            </DashboardPanel>

            <div>스택태그들</div>
        </div>
    </div>
  )
}

export default ErrorLogContent