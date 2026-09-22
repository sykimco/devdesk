type StatCardProps = {
    title: string
    value: number
    content: string
}

function StatCard({title,value,content}:StatCardProps) {
    return(
        <div>
            <h3>{title}</h3>
            <h1>{value}</h1>
            <p>{content}</p>
        </div>
    )
}

export default StatCard