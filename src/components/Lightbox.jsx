import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

export default function Lightbox({ fotos, indiceInicial = 0, onFechar }) {
  const [indice, setIndice] = useState(indiceInicial)

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onFechar() }
    document.addEventListener("keydown", handler)
    return () => document.removeEventListener("keydown", handler)
  }, [onFechar])

  function anterior() { setIndice(i => (i - 1 + fotos.length) % fotos.length) }
  function seguinte() { setIndice(i => (i + 1) % fotos.length) }

  return createPortal(
    <div className="lightbox-overlay" onClick={onFechar}>
      <button className="lightbox-fechar" onClick={onFechar}>✕</button>
      <div className="lightbox-content" onClick={e => e.stopPropagation()}>
        {fotos.length > 1 && (
          <button className="lightbox-nav lightbox-nav--prev" onClick={anterior}>‹</button>
        )}
        <img className="lightbox-img" src={fotos[indice]} alt={`foto ${indice + 1}`} />
        {fotos.length > 1 && (
          <button className="lightbox-nav lightbox-nav--next" onClick={seguinte}>›</button>
        )}
      </div>
      {fotos.length > 1 && (
        <div className="lightbox-dots">
          {fotos.map((_, i) => (
            <span
              key={i}
              className={`lightbox-dot${i === indice ? " active" : ""}`}
              onClick={e => { e.stopPropagation(); setIndice(i) }}
            />
          ))}
        </div>
      )}
    </div>,
    document.body
  )
}
