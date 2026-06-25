import { useState, useRef } from "react"
import { validarPercurso, TIPOS_PERCURSO, DIFICULDADES } from "../lib/validation"
import FotoUpload from "./FotoUpload"

export default function PercursoForm({ inicial, onSubmit, submitLabel = "Guardar", onCancel }) {
  const [form, setForm] = useState({
    nome: "", descricao: "", localizacao: "", tipo: TIPOS_PERCURSO[0],
    dificuldade: DIFICULDADES[0], distancia: "", duracao: "", gratuito: true, imagem: "",
    latitude: "", longitude: "",
    ...inicial,
  })
  const [erros, setErros] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [sugestoes, setSugestoes] = useState([])
  const [pesquisando, setPesquisando] = useState(false)
  const timerRef = useRef(null)

  const change = (e) => {
    const { name, value, type, checked } = e.target
    setForm(f => ({ ...f, [name]: type === "checkbox" ? checked : value }))
  }

  function handleLocalizacao(e) {
    const val = e.target.value
    setForm(f => ({ ...f, localizacao: val, latitude: "", longitude: "" }))
    setSugestoes([])
    clearTimeout(timerRef.current)
    if (val.trim().length < 3) { setPesquisando(false); return }
    setPesquisando(true)
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&limit=5`,
          { headers: { "Accept-Language": "pt" } }
        )
        setSugestoes(await res.json())
      } catch { /* silencioso */ }
      finally { setPesquisando(false) }
    }, 500)
  }

  function selecionarSugestao(s) {
    setForm(f => ({ ...f, localizacao: s.display_name, latitude: s.lat, longitude: s.lon }))
    setSugestoes([])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const v = validarPercurso(form)
    setErros(v)
    if (Object.keys(v).length > 0) return
    setSubmitting(true)
    try { await onSubmit(form) }
    finally { setSubmitting(false) }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <div className="form-grid">
        <div className="form-field full">
          <label>Nome do percurso *</label>
          <input name="nome" className={erros.nome ? "error" : ""} value={form.nome} onChange={change} placeholder="Ex: Trilho da Serra de Sintra" />
          {erros.nome && <span className="field-error">{erros.nome}</span>}
        </div>

        <div className="form-field full">
          <label>Descrição *</label>
          <textarea name="descricao" className={erros.descricao ? "error" : ""} value={form.descricao} onChange={change} placeholder="Descreve o percurso, paisagem, pontos de interesse, terreno..." />
          {erros.descricao && <span className="field-error">{erros.descricao}</span>}
        </div>

        <div className="form-field">
          <label>Localização (partida) *</label>
          <div className="loc-wrapper">
            <input
              name="localizacao"
              className={erros.localizacao ? "error" : ""}
              value={form.localizacao}
              onChange={handleLocalizacao}
              onBlur={() => setTimeout(() => setSugestoes([]), 200)}
              placeholder="Pesquisa uma localização…"
              autoComplete="off"
            />
            {pesquisando && <span className="loc-searching">A pesquisar…</span>}
            {sugestoes.length > 0 && (
              <ul className="loc-sugestoes">
                {sugestoes.map((s, i) => (
                  <li key={i} className="loc-sugestao" onMouseDown={() => selecionarSugestao(s)}>
                    {s.display_name}
                  </li>
                ))}
              </ul>
            )}
          </div>
          {form.latitude && form.longitude && (
            <span className="loc-coords">
              📍 {parseFloat(form.latitude).toFixed(5)}, {parseFloat(form.longitude).toFixed(5)}
            </span>
          )}
          {erros.localizacao && <span className="field-error">{erros.localizacao}</span>}
        </div>

        <div className="form-field">
          <label>Tipo de percurso *</label>
          <select name="tipo" value={form.tipo} onChange={change}>
            {TIPOS_PERCURSO.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="form-field">
          <label>Dificuldade *</label>
          <select name="dificuldade" className={erros.dificuldade ? "error" : ""} value={form.dificuldade} onChange={change}>
            {DIFICULDADES.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {erros.dificuldade && <span className="field-error">{erros.dificuldade}</span>}
        </div>

        <div className="form-field">
          <label>Distância (km) *</label>
          <input name="distancia" type="number" step="0.1" min="0" className={erros.distancia ? "error" : ""} value={form.distancia} onChange={change} placeholder="5.0" />
          {erros.distancia && <span className="field-error">{erros.distancia}</span>}
        </div>

        <div className="form-field">
          <label>Duração estimada (minutos) *</label>
          <input name="duracao" type="number" min="1" className={erros.duracao ? "error" : ""} value={form.duracao} onChange={change} placeholder="90" />
          {erros.duracao && <span className="field-error">{erros.duracao}</span>}
        </div>

        <div className="form-field full">
          <label>Foto (opcional)</label>
          <FotoUpload
            fotos={form.imagem ? [form.imagem] : []}
            onChange={fotos => setForm(f => ({ ...f, imagem: fotos[0] ?? "" }))}
            max={1}
          />
        </div>

        <div className="form-field full" style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <input id="gratuito" name="gratuito" type="checkbox" checked={form.gratuito} onChange={change} style={{ width: 18, height: 18 }} />
          <label htmlFor="gratuito" style={{ margin: 0 }}>Percurso gratuito (sem custos de acesso)</label>
        </div>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "A guardar..." : submitLabel}</button>
        {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>}
      </div>
    </form>
  )
}
