import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTodosPercursos, getTodosUtilizadores, removerFavorito, getAvaliacoesResumo } from "../lib/db"
import { imagemPercurso, onImgError } from "../lib/imagens"
import Rating from "../components/Rating"

export default function Favoritos() {
  const { user, userProfile, refreshProfile } = useAuth()
  const [percursos, setPercursos] = useState([])
  const [autores, setAutores] = useState({})
  const [avaliacoes, setAvaliacoes] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => { carregar() }, [userProfile?.favoritos])

  async function carregar() {
    setLoading(true)
    const [percs, users, aval] = await Promise.all([getTodosPercursos(), getTodosUtilizadores(), getAvaliacoesResumo()])
    const mapa = {}; users.forEach(u => { mapa[u.uid] = u })
    setAutores(mapa); setAvaliacoes(aval)
    const favs = userProfile?.favoritos || []
    setPercursos(percs.filter(p => favs.includes(p.id)))
    setLoading(false)
  }

  async function handleRemover(e, id) {
    e.preventDefault(); e.stopPropagation()
    await removerFavorito(user.uid, id)
    await refreshProfile()
  }

  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Favoritos</h1>
        <p className="page-sub">Os percursos que queres fazer.</p>
      </div>

      {loading ? (
        <div className="empty">A carregar...</div>
      ) : percursos.length === 0 ? (
        <div className="empty"><span className="empty-emoji">⭐</span><p>Ainda não tens percursos favoritos.</p></div>
      ) : (
        <div className="card-grid">
          {percursos.map(p => {
            const autor = autores[p.autorUid]
            const inicial = (autor?.primeiroNome?.[0] || "?").toUpperCase()
            return (
              <Link to={`/percurso/${p.id}`} className="trail-card" key={p.id}>
                <div className="trail-card-img">
                  <img src={imagemPercurso(p)} alt={p.nome} loading="lazy" onError={onImgError} />
                  <span className="trail-type-tag">{p.tipo}</span>
                  <button className="trail-fav" onClick={(e) => handleRemover(e, p.id)} title="Remover dos favoritos">⭐</button>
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
