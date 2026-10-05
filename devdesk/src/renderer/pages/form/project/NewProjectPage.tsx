import React from 'react'
import { useNavigate } from 'react-router-dom'
import type { HTMLInputTypeAttribute } from 'react'
import EditorFormLayout from '../../../shared/components/form/EditorFormLayout'
type InputProps = {
    label:string
    inputType: HTMLInputTypeAttribute
    sub: string
}

function NewProjectPage() {
  const navigate = useNavigate()
  const inputs: InputProps[] = [
    {
        label:'Project Name',
        inputType: 'text',
        sub: '프로젝트 이름을 입력하세요.'
    },
    {
        label:'Description',
        inputType: 'text',
        sub: '프로젝트 설명을 입력하세요.'
    },
    {
        label:'Start Date',
        inputType: 'date',
        sub: '프로젝트 시작일입니다.'
    },
    {
        label:'Target Name',
        inputType: 'date',
        sub: '프로젝트 마감일입니다.'
    },
    {
        label:'Github Repository URL',
        inputType: 'text',
        sub: '깃허브 주소를 입력하세요.'
    }
    
  ]

  function handleSubmit() {
    return 0
  }
  return (
   <EditorFormLayout
    title = "New Project"
    submitLabel='Create Project'
    onSubmit={handleSubmit}
    onCancel={()=>navigate(-1)}
   >

   </EditorFormLayout>
  )
}

export default NewProjectPage