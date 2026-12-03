import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import App from './App.jsx'
import CroppingPage from './components/CroppingPage.jsx'

// …/cropping is its own page; there is no router.
const Page = /\/cropping\/?$/.test(window.location.pathname) ? CroppingPage : App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
