//import { useState } from 'react'
import {BrowserRouter,Routes,Route, Navigate} from 'react-router-dom'
// import reactLogo from './assets/react.svg'
// import viteLogo from './assets/vite.svg'
// import heroImg from './assets/hero.png'
import './App.css'
import Acceuil from './pages/acceuil'
import Utilisateur from './pages/utilisateur'
import Connexion from './pages/connexion'
import Besoins from './pages/besoins'
import Decaissements from './pages/decaissements'
import Liste_User from './pages/liste_User'



function App() {


  return (
    <BrowserRouter>
    <Routes>
      <Route path="/" element={<Navigate to="/connexion" />} />
      <Route path="/connexion" element={<Connexion />} />
      <Route path="/besoins" element={<Besoins />} />
      <Route path='/decaissements' element={<Decaissements  />} />
      <Route path="/utilisateur" element={<Utilisateur />} />
      <Route path="/liste_users" element={<Liste_User />} />
    </Routes>
    </BrowserRouter>
   
  )
}

export default App
