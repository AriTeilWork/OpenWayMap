import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import 'leaflet/dist/leaflet.css'
import './styles.css'
import { ServiceHealth } from './ServiceHealth'
import { TransportMap } from './TransportMap'

function App() {
  return (
    <>
      <header>
        <h1><img src="/map.svg" width="36" height="36" alt="" />OpenWayMap</h1>
        <ServiceHealth />
      </header>
      <TransportMap />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
