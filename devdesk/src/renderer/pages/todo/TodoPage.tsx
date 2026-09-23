import React from 'react'
import DashboardPanel from '../../shared/components/DashboardPanel/DashboardPanel'
import DashboardItem from '../../shared/components/DashboardItem/DashboardItem'

function TodoPage() {
  return (
    <div>
      <h2>TodoPage</h2>
      <p>12개 미완료</p>
      <div>태그들</div>
      <div>
        <DashboardPanel title="TODO">
          <DashboardItem title="test1">
            <div>
              <p>태그</p>
              <p>날짜</p>
            </div>
          </DashboardItem>
        </DashboardPanel>

         <DashboardPanel title="In Progress">
          <DashboardItem title="test1">
            <div>
              <p>태그</p>
              <p>날짜</p>
            </div>
          </DashboardItem>
        </DashboardPanel>

         <DashboardPanel title="Done">
          <DashboardItem title="test1">
            <div>
              <p>태그</p>
              <p>날짜</p>
            </div>
          </DashboardItem>
        </DashboardPanel>
      </div>

    </div>
  )
}

export default TodoPage