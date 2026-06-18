import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercurso } from "../lib/db"

const TIPO_EMOJI = {
  "Trilho pedestre": "🥾",
  "Rota de bicicleta": "🚴",
  "BTT": "🚵",
  "Passeio urbano": "🏙️",
  "Corrida": "🏃",
  "Caminhada na natureza": "🌿",
  "Outro": "🗺️",
}

const DIFICULDADE_COR = {
  "Fácil": "badge-facil",
  "Moderado": "badge-moderado",
  "Difícil": "badge-dificil",
}

function formatarData(ts) {
  if (!ts) return "—"
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString("pt-PT", { day: "2-digit", month: "long", year: "numeric" })
}

export default function PercursoDetalhe() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [percurso, setPercurso] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { carregar() }, [id])

  async function carregar() {
    setLoading(true)
    const p = await getPercurso(id)
    setPercurso(p)
    setLoading(false)
  }

  if (loading) return <div className="empty">A carregar...</div>
  if (!percurso) return <div className="alert alert-error">Percurso não encontrado.</div>

  const eAutor = user?.uid === percurso.autorUid
  const podeEditar = eAutor || isAdmin

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}>← Voltar</button>
            <div>
              <h1 className="page-title">{percurso.nome}</h1>
              <p className="page-sub">Publicado por {percurso.autorNome} · {formatarData(percurso.criadoEm)}</p>
            </div>
          </div>
          {podeEditar && (
            <Link to={`/percurso/${id}/editar`} className="btn btn-primary">Editar</Link>
          )}
        </div>
      </div>

      <div className="detalhe-layout">
        {/* Card principal */}
        <div className="card detalhe-card">
          <div className="detalhe-hero">
            <span className="detalhe-emoji">{TIPO_EMOJI[percurso.tipo] ?? "🗺️"}</span>
            <div className="percurso-badges">
              <span className="badge badge-tipo">{percurso.tipo}</span>
              <span className={`badge ${DIFICULDADE_COR[percurso.dificuldade] ?? ""}`}>{percurso.dificuldade}</span>
              {percurso.gratuito
                ? <span className="badge badge-facil">Gratuito</span>
                : <span className="badge badge-dificil">Pago</span>}
            </div>
          </div>

          <div className="detalhe-stats">
            <div className="detalhe-stat">
              <span className="detalhe-stat-label">Localização</span>
              <strong>📍 {percurso.localizacao}</strong>
            </div>
            <div className="detalhe-stat">
              <span className="detalhe-stat-label">Distância</span>
              <strong>📏 {Number(percurso.distancia).toFixed(1)} km</strong>
            </div>
            <div className="detalhe-stat">
              <span className="detalhe-stat-label">Duração estimada</span>
              <strong>⏱ {percurso.duracao} min</strong>
            </div>
          </div>

          {percurso.descricao && (
            <div className="detalhe-descricao">
              <h3 className="detalhe-section-title">Descrição</h3>
              <p>{percurso.descricao}</p>
            </div>
          )}
        </div>

        {/* Avaliações — passo 4 */}
        <div className="card detalhe-reviews-placeholder">
          <h3 className="detalhe-section-title">Avaliações</h3>
          <div className="empty" style={{ padding: "32px 0" }}>
            <span className="empty-emoji">💬</span>
            <p>As avaliações chegam em breve.</p>
          </div>
        </div>
      </div>
    </>
  )
}
