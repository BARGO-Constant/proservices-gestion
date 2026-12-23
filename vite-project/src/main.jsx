
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './index.css'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'
import { applyTheme, getStoredTheme } from './theme.js'

applyTheme(getStoredTheme())

const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm("Une nouvelle version de l'application est disponible. Voulez-vous la mettre à jour ?")) {
      updateSW(true)
    }
  },

  onOfflineReady() {
    console.log("L'application est prête à être utilisée hors ligne.")
  }
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
