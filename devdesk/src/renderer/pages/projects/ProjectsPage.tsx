import React from 'react'
import DashboardPanel from '../../shared/components/DashboardPanel/DashboardPanel'
import DashboardItem from '../../shared/components/DashboardItem/DashboardItem'
import { useNavigate } from 'react-router-dom'

function ProjectsPage() {
    const navigate = useNavigate();
  return (
    <div>
        <h2>Projects</h2>
        <p>6개 프로젝트 / 4개 진행 중</p>
        <button 
            type="button" 
            onClick={()=>(navigate("/project/new"))}
            >
                + 프로젝트 추가
                </button>

        <DashboardPanel title="showsave">
            <DashboardItem title="">
                <p>Local developer project</p>
                <div>
                    <p>진행도</p>
                    <p>스택 태그들</p>
                    <p>todo / 6</p>
                    <p>api / 6</p>
                    <p>error / 6</p>
                </div>

                <div>
                    <p>깃허브주소</p>
                    <p>날짜</p>
                </div>

            </DashboardItem>
        </DashboardPanel>
        </div>
  )
}

export default ProjectsPage