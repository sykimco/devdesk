import NoteContent from "./components/NoteContent/NoteContent"
import NoteSidebar from "./components/NoteSidebar"

function ApiNotes() {
    return(
        <div>
            <div>
                <NoteSidebar/>
                <NoteContent/>
            </div>
        </div>
    )
}

export default ApiNotes