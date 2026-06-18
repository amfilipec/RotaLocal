import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercursosDoUtilizador, eliminarPercurso } from "../lib/db"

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

export default function OsMeusPercursos() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [percursos, setPercursos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { carregar() }, [])

  async function carregar() {
    setLoading(true)
    setPercursos(await getPercursosDoUtilizador(user.uid))
    setLoading(false)
  }

  async function handleEliminar(id) {
    if (!window.confirm("Eliminar este percurso?")) return
    await eliminarPercurso(id)
    carregar()
  }

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1 className="page-title">Os meus percursos</h1>
            <p className="page-sub">Gere os percursos que publicaste.</p>
          </div>
          <Link to="/percurso/novo" className="btn btn-primary">+ Criar percurso</Link>
        </div>
      </div>

      {loading ? (
        <div className="empty">A carregar...</div>
      ) : percursos.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🗺️</span>
          <p>Ainda não publicaste nenhum percurso.</p>
          <Link to="/percurso/novo" className="btn btn-primary" style={{ marginTop: 16 }}>Publicar o primeiro</Link>
        </div>
      ) : (
        <div className="percursos-grid">
          {percursos.map(p => (
            <div key={p.id} className="percurso-card">
              <div className="percurso-card-top">
                <span className="percurso-emoji">{TIPO_EMOJI[p.tipo] ?? "🗺️"}</span>
                <div className="percurso-badges">
                  <span className="badge badge-tipo">{p.tipo}</span>
                  <span className={`badge ${DIFICULDADE_COR[p.dificuldade] ?? ""}`}>{p.dificuldade}</span>
                </div>
              </div>

              <Link to={`/percurso/${p.id}`} className="percurso-nome-link">
                <h3 className="percurso-nome">{p.nome}</h3>
              </Link>

              <div className="percurso-stats">
                <span>📍 {p.localizacao}</span>
                <span>📏 {Number(p.distancia).toFixed(1)} km</span>
                <span>⏱ {p.duracao} min</span>
                <span>{p.gratuito ? "🆓 Gratuito" : "💰 Pago"}</span>
              </div>

              <div className="percurso-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/percurso/${p.id}/editar`)}>Editar</button>
                <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(p.id)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
