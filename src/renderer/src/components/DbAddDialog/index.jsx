import { useRef } from "react";
import { createPortal } from "react-dom";

export default function DbAddDialog({setShowAddDialog, getDB}){
    //refs
    const nameRef = useRef("");
    //functions
    const handleCreation = async (event) => {
        event.preventDefault();
        console.log("Submit")
        const result = await window.api.createDb(nameRef.current.value);
        if(result){
            setShowAddDialog(false)
            getDB()
        }

    }

    return createPortal(<form onSubmit={handleCreation}>
        <input ref={nameRef} type="text" name="db_name" placeholder="Имя новой БД"></input>
        <input type="submit"></input>
    </form>, document.body)
}