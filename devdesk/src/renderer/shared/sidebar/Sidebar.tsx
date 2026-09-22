import { NavLink } from "react-router-dom"

function Sidebar() {
    const menu = [
        {
            id:1,
            value:"Dashboard",
            path: "/"
        },
        {
            id:2,
            value:"Projects",
            path: "/project"

        },
        {
            id:3,
            value:"TODO",
            path: "/todo"
            
        },
        {
            id:4,
            value:"API Notes",
            path: "/api-note"

        },
        {
            id:5,
            value:"Error Log",
            path: "/error-log"

        },
        {
            id:6,
            value:"Search",
            path: "/search"

        },

    ]

    return (
        
        <section className="sidebar">
                <h2 className="sidebar-logo">DEV DESK</h2>
                <p>local v0.1.0</p>
            <nav className="sidebar-menu">
                {menu.map((item)=>(
                    <NavLink to={item.path} key={item.id}>
                        {item.value}
                    </NavLink>
                ))}
            </nav>
        </section>
    )
}

export default Sidebar