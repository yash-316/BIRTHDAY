import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import '@fontsource/playfair-display/latin-400.css'
import '@fontsource/playfair-display/latin-600.css'
import '@fontsource/playfair-display/latin-600-italic.css'
import '@fontsource/caveat/latin-400.css'
import '@fontsource/caveat/latin-700.css'
import App from './App'
import { settings } from './data/settings'
import './styles/globals.css'
import './styles/animations.css'

// colour theme from src/data/settings.js
for (const [name, value] of Object.entries(settings.colors)) {
  const css = name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)
  document.documentElement.style.setProperty(`--color-${css}`, value)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
