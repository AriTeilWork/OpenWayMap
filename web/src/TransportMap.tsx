import { useRef, useState } from 'react'
import type { LatLngTuple, Map, TileLayer as Tiles } from 'leaflet'
import { MapContainer, ScaleControl, TileLayer, ZoomControl } from 'react-leaflet'

const vaasa: LatLngTuple = [63.095, 21.616]
const initialZoom = 13

export function TransportMap() {
  const map = useRef<Map>(null)
  const tiles = useRef<Tiles>(null)
  const [unavailable, setUnavailable] = useState(false)

  return (
    <main aria-label="Interactive map">
      <MapContainer ref={map} center={vaasa} zoom={initialZoom} zoomControl={false}>
        <TileLayer
          ref={tiles}
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
          eventHandlers={{
            load() {
              const container = tiles.current?.getContainer()
              setUnavailable(!container?.querySelector('.leaflet-tile-loaded'))
            },
          }}
        />
        <ZoomControl position="topright" />
        <ScaleControl imperial={false} />
      </MapContainer>
      <button
        type="button"
        className="recenter"
        title="Return to Vaasa, Finland"
        onClick={() => map.current?.setView(vaasa, initialZoom)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="2.5" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2" />
        </svg>
        Vaasa, Finland
      </button>
      {unavailable && (
        <div className="tile-error" role="status">
          Map tiles unavailable
          <button type="button" onClick={() => tiles.current?.redraw()}>Retry</button>
        </div>
      )}
    </main>
  )
}
