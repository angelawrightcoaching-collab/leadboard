import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AccessGate from './AccessGate.jsx'

function Root() {
  const [granted, setGranted] = useState(
    () => Boolean(localStorage.getItem('lb_access_granted'))
  )

  if (granted) return <App />
  return <AccessGate onSuccess={() => setGranted(true)} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
