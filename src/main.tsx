import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { PortalProvider } from './store/PortalProvider'
import './index.css'

// Site projet GitHub Pages servi sous /deportal-demo/ ; en local (racine),
// le basename reste '/'. Les liens directs profonds sont gérés par un
// fallback 404.html (copie de index.html) lors du build.
const basename = window.location.pathname.startsWith('/deportal-demo') ? '/deportal-demo' : '/'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PortalProvider>
      <BrowserRouter basename={basename}>
        <App />
      </BrowserRouter>
    </PortalProvider>
  </StrictMode>,
)
