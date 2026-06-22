import { useState, useEffect, useMemo } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTodosPercursos, getTodosUtilizadores, adicionarFavorito, removerFavorito, getAvaliacoesResumo } from "../lib/db"
import { TIPOS_PERCURSO } from "../lib/validation"
import { imagemPercurso, onImgError } from "../lib/imagens"
import Rating from "../components/Rating"

export default function Explorar() {
  const { user, userProfile, refreshProfile } = useAuth()
  const [percursos, setPercursos] = useState([])
  const [autores, setAutores] = useState({})
  const [avaliacoes, setAvaliacoes] = useState({})
  const [loading, setLoading] = useState(true)

  const [texto, setTexto] = useState("")
  const [tipo, setTipo] = useState("")
  const [distMin, setDistMin] = useState("")
  const [distMax, setDistMax] = useState("")
  const [durMin, setDurMin] = useState("")
  const [durMax, setDurMax] = useState("")
  const [ordenar, setOrdenar] = useState("")

  useEffect(() => { carregar() }, [])

  async function carregar() {
    setLoading(true)
    const [percs, users, aval] = await Promise.all([getTodosPercursos(), getTodosUtilizadores(), getAvaliacoesResumo()])
    const mapa = {}; users.forEach(u => { mapa[u.uid] = u })
    setAutores(mapa); setAvaliacoes(aval); setPercursos(percs); setLoading(false)
  }

  const favoritos = userProfile?.favoritos || []

  async function toggleFav(e, percursoId) {
    e.preventDefault(); e.stopPropagation()
    if (favoritos.includes(percursoId)) await removerFavorito(user.uid, percursoId)
    else await adicionarFavorito(user.uid, percursoId)
    await refreshProfile()
  }

  const filtrados = useMemo(() => {
    return percursos.filter(p => {
      const t = texto.trim().toLowerCase()
      if (t && !(`${p.nome} ${p.localizacao} ${p.descricao}`.toLowerCase().includes(t))) return false
      if (tipo && p.tipo !== tipo) return false
      if (distMin !== "" && Number(p.distancia) < Number(distMin)) return false
      if (distMax !== "" && Number(p.distancia) > Number(distMax)) return false
      if (durMin !== "" && Number(p.duracao) < Number(durMin)) return false
      if (durMax !== "" && Number(p.duracao) > Number(durMax)) return false
      return true
    })
  }, [percursos, texto, tipo, distMin, distMax, durMin, durMax])

  const ordenados = useMemo(() => {
    const arr = [...filtrados]
    if (ordenar === "nome") arr.sort((a, b) => a.nome.localeCompare(b.nome))
    else if (ordenar === "distancia") arr.sort((a, b) => a.distancia - b.distancia)
    else if (ordenar === "duracao") arr.sort((a, b) => a.duracao - b.duracao)
    else if (ordenar === "avaliacao") arr.sort((a, b) => (avaliacoes[b.id]?.media || 0) - (avaliacoes[a.id]?.media || 0))
    return arr
  }, [filtrados, ordenar, avaliacoes])

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1 className="page-title">Explorar percursos</h1>
            <p className="page-sub">Trilhos, rotas e passeios partilhados pela comunidade.</p>
          </div>
        </div>
      </div>

      <div className="filters">
        <div className="filter-group search" style={{ flex: 1, minWidth: 200 }}>
          <label>Pesquisar</label>
          <input value={texto} onChange={e => setTexto(e.target.value)} placeholder="Nome ou localização..." />
        </div>
        <div className="filter-group">
          <label>Tipo</label>
          <select value={tipo} onChange={e => setTipo(e.target.value)}>
            <option value="">Todos</option>
            {TIPOS_PERCURSO.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label>Distância (km)</label>
          <div className="range-row">
            <input type="number" placeholder="mín" value={distMin} onChange={e => setDistMin(e.target.value)} />
            <span>–</span>
            <input type="number" placeholder="máx" value={distMax} onChange={e => setDistMax(e.target.value)} />
          </div>
        </div>
        <div className="filter-group">
          <label>Duração (min)</label>
          <div className="range-row">
            <input type="number" placeholder="mín" value={durMin} onChange={e => setDurMin(e.target.value)} />
            <span>–</span>
            <input type="number" placeholder="máx" value={durMax} onChange={e => setDurMax(e.target.value)} />
          </div>
        </div>
        <div className="filter-group">
          <label>Ordenar por</label>
          <select value={ordenar} onChange={e => setOrdenar(e.target.value)}>
            <option value="">Mais recentes</option>
            <option value="avaliacao">Melhor avaliação</option>
            <option value="nome">Nome (A–Z)</option>
            <option value="distancia">Distância</option>
            <option value="duracao">Duração</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="empty">A carregar percursos...</div>
      ) : ordenados.length === 0 ? (
        <div className="empty"><span className="empty-emoji">🥾</span><p>Nenhum percurso encontrado.</p></div>
      ) : (
        <div className="card-grid">
          {ordenados.map(p => {
            const autor = autores[p.autorUid]
            const isFav = favoritos.includes(p.id)
            const inicial = (autor?.primeiroNome?.[0] || "?").toUpperCase()
            return (
              <Link to={`/percurso/${p.id}`} className="trail-card" key={p.id}>
                <div className="trail-card-img">
                  <img src={imagemPercurso(p)} alt={p.nome} loading="lazy" onError={onImgError} />
                  <span className="trail-type-tag">{p.tipo}</span>
                  <button className="trail-fav" onClick={(e) => toggleFav(e, p.id)} title="Favorito">
                    {isFav ? "⭐" : "☆"}
                  </button>
                </div>
                <div className="trail-card-body">
                  <h3 className="trail-card-title">{p.nome}</h3>
                  <p className="trail-card-loc">📍 {p.localizacao}</p>
                  <div className="trail-rating-row">
                    <Rating media={avaliacoes[p.id]?.media} total={avaliacoes[p.id]?.total} size="sm" />
                  </div>
                  <div className="trail-stats">
                    <div className="trail-stat"><div className="v">{Number(p.distancia).toFixed(1)}</div><div className="l">km</div></div>
                    <div className="trail-stat"><div className="v">{p.duracao}</div><div className="l">min</div></div>
                    <div className="trail-stat"><div className="v">{p.gratuito ? "Grátis" : "Pago"}</div><div className="l">acesso</div></div>
                  </div>
                  <div className="trail-card-foot">
                    <span className="trail-author">
                      <span className="avatar">{inicial}</span>
                      <span>
                        <span>{autor ? `${autor.primeiroNome} ${autor.apelido}` : "—"}</span>
                        {autor?.email && <span className="trail-author-email">{autor.email}</span>}
                      </span>
                    </span>
                    <span className={`diff-pill diff-${p.dificuldade}`}>{p.dificuldade}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </>
  )
}
