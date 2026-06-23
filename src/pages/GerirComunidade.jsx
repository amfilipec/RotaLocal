import { useState, useEffect, useMemo } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTodosPostsComunidade, eliminarPostComunidade } from "../lib/db"

function formatarData(ts) {
  if (!ts) return "—"
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

export default function GerirComunidade() {
  const { isAdmin } = useAuth()
  const navigate = useNavigate()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [texto, setTexto] = useState("")

  useEffect(() => {
    if (!isAdmin) { navigate("/dashboard"); return }
    carregar()
  }, [])

  async function carregar() {
    setLoading(true)
    setPosts(await getTodosPostsComunidade())
    setLoading(false)
  }

  const visíveis = useMemo(() => {
    const t = texto.trim().toLowerCase()
    if (!t) return posts
    return posts.filter(p =>
      p.conteudo?.toLowerCase().includes(t) ||
      p.autorNome?.toLowerCase().includes(t) ||
      p.autorEmail?.toLowerCase().includes(t)
    )
  }, [posts, texto])

  async function handleEliminar(p) {
    if (!window.confirm(`Eliminar este post de ${p.autorNome}?`)) return
    await eliminarPostComunidade(p.percursoId, p.id)
    carregar()
  }

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1 className="page-title">Comunidade</h1>
            <p className="page-sub">Gere os posts publicados na comunidade dos percursos.</p>
          </div>
        </div>
      </div>

      <div className="filters">
        <div className="filter-group search" style={{ flex: 1, minWidth: 180 }}>
          <label>Pesquisar</label>
          <input
            value={texto}
            onChange={e => setTexto(e.target.value)}
            placeholder="Autor, email ou conteúdo..."
          />
        </div>
      </div>

      {loading ? (
        <div className="empty">A carregar posts...</div>
      ) : visíveis.length === 0 ? (
        <div className="empty">Nenhum post encontrado.</div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th className="no-sort">Percurso</th>
                <th className="no-sort">Autor</th>
                <th className="no-sort">Conteúdo</th>
                <th className="no-sort">Data</th>
                <th className="no-sort">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visíveis.map(p => (
                <tr key={`${p.percursoId}-${p.id}`}>
                  <td data-label="Percurso">
                    <Link to={`/percurso/${p.percursoId}`} className="btn btn-secondary btn-sm">
                      Ver percurso
                    </Link>
                  </td>
                  <td data-label="Autor">
                    <div>{p.autorNome}</div>
                    <div style={{ fontSize: "0.8rem", opacity: 0.7 }}>{p.autorEmail}</div>
                  </td>
                  <td data-label="Conteúdo">
                    <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {p.conteudo}
                    </span>
                  </td>
                  <td data-label="Data">{formatarData(p.criadoEm)}</td>
                  <td data-label="Ações">
                    <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(p)}>
                      Apagar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
