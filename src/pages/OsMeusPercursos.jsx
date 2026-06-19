import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercursosDoUtilizador, eliminarPercurso } from "../lib/db"
import { imagemPercurso, onImgError } from "../lib/imagens"

export default function OsMeusPercursos() {
  const { user } = useAuth()
  const [percursos, setPercursos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { carregar() }, [])

  async function carregar() {
    setLoading(true)
    setPercursos(await getPercursosDoUtilizador(user.uid))
    setLoading(false)
  }

  async function handleEliminar(e, id) {
    e.preventDefault(); e.stopPropagation()
    if (!window.confirm("Eliminar este percurso?")) return
    await eliminarPercurso(id); carregar()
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
        <div className="empty"><span className="empty-emoji">🗺️</span><p>Ainda não publicaste nenhum percurso.</p>
          <Link to="/percurso/novo" className="btn btn-primary" style={{ marginTop: 16 }}>Publicar o primeiro</Link>
        </div>
      ) : (
        <div className="card-grid">
          {percursos.map(p => (
            <div className="trail-card" key={p.id}>
              <Link to={`/percurso/${p.id}`} className="trail-card-img">
                <img src={imagemPercurso(p)} alt={p.nome} loading="lazy" onError={onImgError} />
                <span className="trail-type-tag">{p.tipo}</span>
              </Link>
              <div className="trail-card-body">
                <h3 className="trail-card-title">{p.nome}</h3>
                <p className="trail-card-loc">📍 {p.localizacao}</p>
                <div className="trail-stats">
                  <div className="trail-stat"><div className="v">{Number(p.distancia).toFixed(1)}</div><div className="l">km</div></div>
                  <div className="trail-stat"><div className="v">{p.duracao}</div><div className="l">min</div></div>
                  <div className="trail-stat"><div className="v">{p.gratuito ? "Grátis" : "Pago"}</div><div className="l">acesso</div></div>
                </div>
                <div className="trail-card-foot" style={{ gap: 8 }}>
                  <Link className="btn btn-secondary btn-sm" to={`/percurso/${p.id}/editar`}>Editar</Link>
                  <button className="btn btn-danger btn-sm" onClick={(e) => handleEliminar(e, p.id)}>Eliminar</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
