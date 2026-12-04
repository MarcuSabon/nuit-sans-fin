import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './styles/theme.css'
import './styles/base.css'
import './styles/mascotte.css'
import App from './App.jsx'
import { enregistrerServiceWorker } from './traversee/horsConnexion'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)

// Mode hors connexion (traversée sous la Manche) : en production seulement.
enregistrerServiceWorker()
