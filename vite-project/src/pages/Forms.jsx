import { useState,useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useNavigate } from "react-router-dom"
import InstallButton from "./InstallButton.jsx"
import { useLocation } from 'react-router-dom'


import "./css/connexion.css"


function Forms({ buttonText, showRemember, url,showFonction }) {
   const  navigate=useNavigate()

     //modification

        const location=useLocation()
        const user=location.state?.user

         const finalbuttontext = user ? "Modifier" : buttonText


        //creation


    const [username, setusername] = useState(user?.username || "")
    //const [remember, setRemember] = useState(false)
   
    const [password, setpassword] = useState("")
    const [fonction,setFonction]=useState(user?.fonction || "")

    // message d'erreur ou de succès
    const [message,setMessage]=useState("")
    
    useEffect(()=>{
    
       if(message){
    const timer= setTimeout(()=>{
    
     setMessage(null)
    },5000)
    return ()=>clearTimeout(timer)
    }
    
    },[message])



    const Onsubmit = async (event) => {
        event.preventDefault()
        


        //si fonction vide
        if (showFonction && !fonction) {
            alert("Veuillez choisir une fonction")
            return
            }

        
      const finalUrl = user
        ? `http://192.168.100.247:5173/users/update/${user.id}`
        : url

       

       
       const token = localStorage.getItem("token")


            console.log("role:",fonction)


        const response = await fetch(finalUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
               ...(token && {
            Authorization: `Bearer ${token}`
                     })
            },

            

            body: JSON.stringify({ username, password ,fonction: showFonction ? fonction : undefined })
        })

        const data = await response.json()
        console.log(data)

        if (response.ok) {

             setMessage(data.message)

            if(user)    {

                navigate("/liste_users", { state: { message: data.message } })
                return
                        }


            if (data.token) {
                        localStorage.setItem("token", data.token)
                        navigate("/besoins")
                    } 

                
                }

        
            
            

       
    
    }


   



    return (
        <>

        { message && (
                <div  className="message">
                    {message}
                </div>
            )}


            {/* <div className='install-btn'>
                <InstallButton />
            </div> */}


            <div className="connexion">


                <div className="form">

                    <img src="Icon.png" alt="" />
                    <h2>Proservices Gestion</h2>


                 { !showFonction ? (<h4>Connexion</h4>) : null}
                    <form onSubmit={Onsubmit} method="post">
                        <label htmlFor="username">Nom d'utilisateur:</label> <br />
                        <input type="text" name="username" value={username} onChange={(e) => setusername(e.target.value)} placeholder="Nom d'utilisateur" required /> <br /> <br /> <br />


                    {showFonction && (
                            <>
                               <label htmlFor="fonction">Fonction:</label> <br />
                       
                      <select
                    name="fonction"
                    value={fonction}
                    onChange={(e) => setFonction(e.target.value)}
                    >

                    <option value="">-- Choisir une fonction --</option>

                    <option value="Directeur_General">Directeur Général</option>
                    <option value="Chef_de_Service">Chef de Service</option>
                    <option value="Technicien">Technicien</option>
                    <option value="CAISSIERE">Caissière</option>
                    <option value="COMPTABLE">Comptable</option>
                    <option value="STAGIAIRE">Stagiaire</option>

                    </select>

                            </>
                        )}



                        <label htmlFor="password">Mot de passe: </label>  <br />
                        <input type="password" name="password" value={password} onChange={(e) => setpassword(e.target.value)} placeholder="Mot de passe" required={!user}/> <br /> <br /> <br />



                        {showRemember && (
                            <>
                                <input type="checkbox" name="remember" id="remember" 

                                
                               style={{display:"none"}} />
                                <label htmlFor="remember"  style={{display:"none"}}>Se souvenir de moi</label>
                              
                                <br /><br />
                            </>
                        )}



                        <button type="submit">{finalbuttontext}</button>
                    </form>
                </div>

                <div className="" >
                    <img src="Cybersecurity grid.png" alt="" className="logo" />
                </div>
            </div>


        </>
    )

}

export default Forms