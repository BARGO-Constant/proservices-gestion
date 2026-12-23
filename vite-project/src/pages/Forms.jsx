import { useState,useEffect } from 'react'
import { useNavigate } from "react-router-dom"
import { useLocation } from 'react-router-dom'
import { server_api } from "../api/config.js"
import { applyTheme, getStoredTheme } from "../theme.js"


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
    const [messageType,setMessageType]=useState("")
    const [isSubmitting,setIsSubmitting]=useState(false)
    const [showPassword,setShowPassword]=useState(false)
    const [theme,setTheme]=useState(getStoredTheme)

    useEffect(() => {
        applyTheme(theme)
    }, [theme])
    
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
            setMessageType("error")
            setMessage("Veuillez choisir une fonction.")
            return
            }

        
      const finalUrl = user
                ? `${server_api}/users/update/${user.id}`
        : url

       

       
        const token = localStorage.getItem("token")

        setIsSubmitting(true)
        try {
            const response = await fetch(finalUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: `Bearer ${token}` })
                },
                body: JSON.stringify({ username, password, fonction: showFonction ? fonction : undefined })
            })

            const data = await response.json().catch(() => ({}))

            if (!response.ok) {
                setMessageType("error")
                setMessage(data.message || `Erreur serveur (${response.status})`)
                return
            }

            setMessageType("success")
            setMessage(data.message || "Opération réussie")

            if (user) {
                navigate("/liste_users", { state: { message: data.message } })
                return
            }

            if (data.token) {
                localStorage.setItem("token", data.token)
                navigate("/besoins")
            }
        } catch (error) {
            setMessageType("error")
            setMessage(`Impossible de joindre le serveur: ${error.message}`)
        } finally {
            setIsSubmitting(false)
        }
    
    }


   



    return (
        <>

        <main className={`auth-screen ${showFonction ? "auth-user-mode" : "auth-login-mode"}`}>
            <aside className="auth-brand-panel">
                <div className="auth-brand-lockup">
                    <span className="auth-brand-mark">PG</span>
                    <span><strong>Proservices</strong><small>Gestion</small></span>
                </div>
                <div className="auth-brand-copy">
                    <span className="auth-brand-kicker">GESTION FINANCIÈRE</span>
                    <h1>Proservices<br />Gestion</h1>
                    <p>Portail de gestion administrative</p>
                </div>
                <div className="auth-brand-index" aria-hidden="true"><span>01</span><i></i><span>03</span></div>
            </aside>

            <section className="auth-main">
                <button
                    className="auth-theme-toggle"
                    type="button"
                    aria-pressed={theme === "dark"}
                    onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
                >
                    <i className={`fas ${theme === "dark" ? "fa-sun" : "fa-moon"}`} aria-hidden="true"></i>
                    <span>{theme === "dark" ? "Thème clair" : "Thème sombre"}</span>
                </button>
                <div className="auth-form-wrap">
                    {showFonction && (
                        <button className="auth-back" type="button" onClick={() => navigate("/liste_users")}>
                            <i className="fas fa-arrow-left" aria-hidden="true"></i> Retour aux utilisateurs
                        </button>
                    )}

                    <div className="auth-form-heading">
                        <p className="auth-eyebrow">{showFonction ? "Administration" : "Espace sécurisé"}</p>
                        <h2>{user ? "Modifier un utilisateur" : showFonction ? "Nouvel utilisateur" : "Connexion"}</h2>
                        <p>{user ? "Mettez à jour le compte et ses droits d’accès." : showFonction ? "Créez un compte et attribuez-lui une fonction." : "Connectez-vous à votre espace de gestion."}</p>
                    </div>

                    {message && (
                        <div className={`auth-message ${messageType}`} role={messageType === "error" ? "alert" : "status"}>
                            <i className={`fas ${messageType === "error" ? "fa-circle-exclamation" : "fa-circle-check"}`} aria-hidden="true"></i>
                            <span>{message}</span>
                        </div>
                    )}

                    <form className="auth-form" onSubmit={Onsubmit}>
                        <div className="auth-field">
                            <label htmlFor="username">Nom d’utilisateur</label>
                            <div className="auth-input-wrap">
                                <i className="fas fa-user" aria-hidden="true"></i>
                                <input
                                    id="username"
                                    type="text"
                                    name="username"
                                    value={username}
                                    onChange={(event) => setusername(event.target.value)}
                                    placeholder="Saisir le nom d’utilisateur"
                                    autoComplete="username"
                                    required
                                />
                            </div>
                        </div>

                        {showFonction && (
                            <div className="auth-field">
                                <label htmlFor="fonction">Fonction</label>
                                <div className="auth-input-wrap">
                                    <i className="fas fa-briefcase" aria-hidden="true"></i>
                                    <select id="fonction" name="fonction" value={fonction} onChange={(event) => setFonction(event.target.value)} required>
                                        <option value="">Choisir une fonction</option>
                                        <option value="Directeur_General">Directeur général</option>
                                        <option value="Chef_de_Service">Chef de service</option>
                                        <option value="Technicien">Technicien</option>
                                        <option value="CAISSIERE">Caissière</option>
                                        <option value="COMPTABLE">Comptable</option>
                                        <option value="STAGIAIRE">Stagiaire</option>
                                    </select>
                                    <i className="fas fa-chevron-down auth-select-chevron" aria-hidden="true"></i>
                                </div>
                            </div>
                        )}

                        <div className="auth-field">
                            <label htmlFor="password">Mot de passe</label>
                            <div className="auth-input-wrap">
                                <i className="fas fa-lock" aria-hidden="true"></i>
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={password}
                                    onChange={(event) => setpassword(event.target.value)}
                                    placeholder={user ? "Laisser vide pour conserver le mot de passe" : "Saisir le mot de passe"}
                                    autoComplete={showFonction ? "new-password" : "current-password"}
                                    required={!user}
                                />
                                <button className="auth-password-toggle" type="button" aria-label={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setShowPassword((visible) => !visible)}>
                                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>

                        {user && <p className="auth-hint">Laissez ce champ vide pour conserver le mot de passe actuel.</p>}

                        <button className="auth-submit" type="submit" disabled={isSubmitting}>
                            <span>{isSubmitting ? "Traitement…" : finalbuttontext}</span>
                            <i className={`fas ${showFonction ? "fa-arrow-right" : "fa-right-to-bracket"}`} aria-hidden="true"></i>
                        </button>
                    </form>
                    <p className="auth-footnote">PROSERVICES GESTION <span>•</span> ACCÈS INTERNE</p>
                </div>
            </section>
        </main>


        </>
    )

}

export default Forms