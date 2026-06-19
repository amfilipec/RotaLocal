import { useState } from "react"

export default function MapaLocalizacao({ localizacao }) {
  const [aberto, setAberto] = useState(false)
  if (!localizacao?.trim()) return null

  const q = encodeURIComponent(localizacao.trim())
  const src = `https://www.openstreetmap.org/export/embed.html?layer=mapnik&marker=&bbox=&query=${q}`
  const linkExterno = `https://www.openstreetmap.org/search?query=${q}`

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
