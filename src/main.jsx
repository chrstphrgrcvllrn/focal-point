import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import App from './App.jsx'
import CroppingPage from './components/CroppingPage.jsx'
import ProgressPage from './components/ProgressPage.jsx'

// …/cropping and …/progress are their own pages; there is no router.
const path = window.location.pathname
const Page = /\/cropping\/?$/.test(path) ? CroppingPage : /\/progress\/?$/.test(path) ? ProgressPage : App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
