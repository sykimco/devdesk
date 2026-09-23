import React from 'react'
import DashboardItem from '../../../shared/components/DashboardItem/DashboardItem'

function NoteSidebar() {
  return (
        <div>  
            <div>
                <h3>API Notes</h3>
                <button>+ 추가</button>
            </div>
            <div>
               프로젝트 태그들
            </div>
            
            <div>
                <DashboardItem>
                    <div>
                        <p>태그</p>
                        <p>제목</p>
                    </div>

                    <p>내용</p>
                    <p>진행중인 프로젝트</p>
                </DashboardItem>
            </div>
        </div>
        
  )
}

export default NoteSidebar