import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useNavigate } from "react-router-dom"

import Acceuil from "./acceuil.jsx"
import { getData,  deleteData } from "../api/api.js"
import { useLocation } from 'react-router-dom'






function Liste_User() {

   const location=useLocation()
  const LocationMessage=location.state?.message

  


  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState(LocationMessage || "")

  useEffect(()=>{
  
     if(message){
  const timer= setTimeout(()=>{
  
   setMessage(null)
  },5000)
  return ()=>clearTimeout(timer)
  }
  
  },[])



  const Navigate=useNavigate()
  

  const handleEdit = (user) => {
   Navigate("/utilisateur",{state:{user}})
  }


  useEffect(() => {
    getData("users", setUsers)

  }, [])



  return (
    <>
      <Acceuil showBesoins={false} showDecaissements={false} showUser={true} besoins={null} decaissements={null} users={users} OnDelete={(id) => deleteData("users", id, setUsers, setMessage)}
        OnUpdate={handleEdit} OnValidate={null}
        OnPrint={null}
        title="Utilisateurs" />

  { message && (
                <div  className="message">
                    {message}
                </div>
            )}


            <div
      className="fab"
      onClick={() => Navigate("/utilisateur")}
    >
      <i className="fas fa-plus"></i>
    </div>


           

    </>

    

  )


}


export default Liste_User

