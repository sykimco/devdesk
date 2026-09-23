import type { ReactNode } from "react"

type DashboardItemProps = {
    itemIcon?: string
    title?: string
    children : ReactNode

}

function DashboardItem({itemIcon,title,children}:DashboardItemProps) {
    return(
        <div>
            {itemIcon&&<p>{itemIcon}</p>}
            <h2>{title}</h2>
            {children}
        </div>
    )
}

export default DashboardItem