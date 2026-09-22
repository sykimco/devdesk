import { ReactNode } from "react"

type DashboardPanelProps = {
    title: string,
    actionLabel?: string
    onAction?: () => void
    children: ReactNode
}

function DashboardPanel({title, actionLabel, onAction,children}:DashboardPanelProps) {
    return(
        <div>
            <header>
                <h1>{title}</h1>
            </header>
            
            {actionLabel && (
                <button type="button" onClick={onAction}>
                    {actionLabel}
                </button>
            )}

            <div>{children}</div>
        </div>
    )
}

export default DashboardPanel