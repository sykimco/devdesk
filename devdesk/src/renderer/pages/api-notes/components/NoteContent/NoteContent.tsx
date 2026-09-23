import React from 'react'
import DashboardPanel from '../../../../shared/components/DashboardPanel/DashboardPanel'
import DashboardItem from '../../../../shared/components/DashboardItem/DashboardItem'

function NoteContent() {
  return (
    <div>
        <div>
            <div>
                <p>태그</p>
                <p>제목</p>
            </div>
            <div>
                <p>설명글</p>
                <div>태그들</div>
            </div>

            <div>
                <button>삭제</button>
                <button>수정</button>
            </div>
        </div>
      

        <div>
            <DashboardPanel title="REQUEST">
                <DashboardItem>
                    <p>내용</p>
                </DashboardItem>
            </DashboardPanel>

            <DashboardPanel title="RESPONSE">
                <DashboardItem>
                    <p>내용</p>
                </DashboardItem>
            </DashboardPanel>
        </div>

        
    </div>
  )
}

export default NoteContent