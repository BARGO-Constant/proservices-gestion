import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useNavigate } from "react-router-dom"

import Acceuil from "./acceuil.jsx"







function Liste_User() {

  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();


  return (
    <>
    <Acceuil  showBesoins={false} showDecaissements={false} showUser={true} besoins={null} decaissements={null} OnDelete={(id)=>deleteData("users",id,setUsers,setMessage)}
                OnUpdate={handleEdit} OnValidate={(id)=>ValidateData("users",id,setUsers,setMessage)} 
                OnPrint={handlePrint}
                  title="USERS" />
    </>

  )


}


  