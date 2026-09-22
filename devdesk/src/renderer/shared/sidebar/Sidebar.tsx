import { NavLink } from "react-router-dom"

function Sidebar() {
    const menu = [
        {
            id:1,
            value:"Dashboard"
        },
        {
            id:2,
            value:"Projects"
        },
        {
            id:3,
            value:"TODO"
        },
        {
            id:4,
            value:"API Notes"
        },
        {
            id:5,
            value:"Error Log"
        },
        {
            id:6,
            value:"Search"
        },

    ]

    return (
        
        <section className="sidebar">
                <h2 className="sidebar-logo">DEV DESK</h2>
                <p>local v0.1.0</p>
            <nav className="sidebar-menu">
                {menu.map((item)=>(
                    <NavLink to="/" key={item.id}>
                        {item.value}
                    </NavLink>
                ))}
            </nav>
        </section>
    )
}

export default Sidebar