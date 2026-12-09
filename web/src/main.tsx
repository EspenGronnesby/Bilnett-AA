import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { LinkLanding } from './ui/LinkLanding'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <LinkLanding />
  </StrictMode>,
)
