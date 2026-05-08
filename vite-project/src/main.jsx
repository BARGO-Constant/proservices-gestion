import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import {registerSW} from 'virtual:pwa-register'

const updateSW=registerSW({
  onNeedRefresh(){
    if(confirm("Une nouvelle version de l'application est disponible. Voulez-vous la mettre à jour ?")){
      updateSW(true)
    }
  },

  onofflineReady(){
    console.log("L'application est prête à être utilisée hors ligne.")
  }

})




createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
