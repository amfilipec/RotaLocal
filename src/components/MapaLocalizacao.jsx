import { useState } from "react"

export default function MapaLocalizacao({ localizacao, latitude, longitude }) {
  const [aberto, setAberto] = useState(false)
  if (!localizacao?.trim()) return null

  const temCoordenadas = latitude && longitude
  const lat = parseFloat(latitude)
  const lon = parseFloat(longitude)

  const src = temCoordenadas
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.015},${lat - 0.01},${lon + 0.015},${lat + 0.01}&layer=mapnik&marker=${lat},${lon}`
    : `https://www.openstreetmap.org/export/embed.html?layer=mapnik&query=${encodeURIComponent(localizacao.trim())}`

  const linkExterno = temCoordenadas
    ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=15`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(localizacao.trim())}`

  return (
    <div className="mapa-bloco">
      {!aberto ? (
        <button className="mapa-toggle" onClick={() => setAberto(true)}>
          🗺️ Ver ponto de partida no mapa
        </button>
      ) : (
        <>
          <div className="mapa-frame">
            <iframe
              title="Mapa do ponto de partida"
              src={src}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="mapa-acoes">
            <a className="btn btn-secondary btn-sm" href={linkExterno} target="_blank" rel="noreferrer">
              Abrir no OpenStreetMap ↗
            </a>
            <button className="btn btn-secondary btn-sm" onClick={() => setAberto(false)}>Esconder mapa</button>
          </div>
        </>
      )}
    </div>
  )
}
