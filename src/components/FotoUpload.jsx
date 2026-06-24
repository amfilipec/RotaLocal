import { useRef, useState } from "react"
import { comprimirImagem } from "../lib/imagens"

export default function FotoUpload({ fotos = [], onChange, max = 3 }) {
  const inputRef = useRef(null)
  const [erro, setErro] = useState(null)

  async function handleFiles(e) {
    setErro(null)
    const ficheiros = Array.from(e.target.files)
    const disponiveis = max - fotos.length
    const selecionados = ficheiros.slice(0, disponiveis)
    try {
      const novas = await Promise.all(selecionados.map(comprimirImagem))
      onChange([...fotos, ...novas])
    } catch {
      setErro("Não foi possível processar uma ou mais imagens.")
    }
    e.target.value = ""
  }

  function remover(idx) {
    onChange(fotos.filter((_, i) => i !== idx))
  }

  return (
    <div className="foto-upload">
      {fotos.map((src, i) => (
        <div key={i} className="foto-thumb">
          <img src={src} alt={`foto ${i + 1}`} />
          <button type="button" className="foto-thumb-remove" onClick={() => remover(i)}>✕</button>
        </div>
      ))}
      {fotos.length < max && (
        <>
          <button type="button" className="foto-add-btn" onClick={() => inputRef.current?.click()}>
            + Foto
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={handleFiles}
          />
        </>
      )}
      {erro && <span className="field-error">{erro}</span>}
    </div>
  )
}
