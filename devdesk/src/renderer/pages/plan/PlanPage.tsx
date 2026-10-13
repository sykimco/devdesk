import { fetchPlan } from '../../features/plans/planSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { AppDispatch, RootState } from '../../app/store';
import { useEffect } from 'react';
import PlanContent from './PlanContent/PlanContent';
type PlanPageProps = {
    projectId: string;
}

function PlanPage({projectId}:PlanPageProps) {
    const navigate = useNavigate()
    const dispatch = useDispatch<AppDispatch>();
    const plan = useSelector(
        (state:RootState) => state.plans.byProject[projectId],
    );

    useEffect(()=>{
        void dispatch(fetchPlan(projectId))
    },[dispatch, projectId]);

    if(!plan || plan.status === 'idle' || plan.status === 'loading'){
        return <p>계획을 불러오는 중..</p>;
    }

    if(plan.status === 'failed') {
        return <p role="alert">계획을 불러오지 못했습니다.</p>
    }

    if(!plan.data || (plan.data.versions.length === 0 && plan.data.items.length === 0)) {
        return(
            <div>
                <h2>아직 등록된 계획이 없습니다.</h2>
                <p>프로젝트의 핵심 기능과 개발 목표를 정리해보세요. 계획을 세우면 진행 상황을 더 명확하게 관리할 수 있습니다.</p>
                <button
                    type="button"
                    onClick={()=>navigate(`/projects/${projectId}/plan/new`)}
                >+ 계획 세우기</button>
            </div>
        )
    }

    return <PlanContent plan={plan.data}/>
   
    
    }

export default PlanPage
