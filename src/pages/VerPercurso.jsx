import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercurso, getInteracoes, criarInteracao, getPostsComunidade, criarPostComunidade } from "../lib/db"
import { validarInteracao } from "../lib/validation"
import { imagemPercurso, onImgError } from "../lib/imagens"
import Rating from "../components/Rating"
import MapaLocalizacao from "../components/MapaLocalizacao"

function formatarData(ts) {
  if (!ts) return "—"
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleString("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
}

function estrelas(n) {
  const v = Number(n) || 0
  return "★".repeat(v) + "☆".repeat(5 - v)
}

export default function VerPercurso() {
  const { id } = useParams()
  const { user, userProfile } = useAuth()
  const [percurso, setPercurso] = useState(null)
  const [interacoes, setInteracoes] = useState([])
  const [conteudo, setConteudo] = useState("")
  const [classificacao, setClassificacao] = useState(5)
  const [erro, setErro] = useState(null)
  const [sucesso, setSucesso] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState("avaliacoes")
  const [postsComunidade, setPostsComunidade] = useState([])
  const [postConteudo, setPostConteudo] = useState("")
  const [postErro, setPostErro] = useState(null)
  const [postSucesso, setPostSucesso] = useState(null)

  useEffect(() => { carregar() }, [id])

  async function carregar() {
    setLoading(true)
    const p = await getPercurso(id)
    setPercurso(p)
    if (p) {
      const [ints, posts] = await Promise.all([getInteracoes(id), getPostsComunidade(id)])
      setInteracoes(ints)
      setPostsComunidade(posts)
    }
    setLoading(false)
  }

  if (loading) return <div className="empty">A carregar...</div>
  if (!percurso) return <div className="alert alert-error">Percurso não encontrado.</div>

  const isAutor = percurso.autorUid === user.uid

  const comClassificacao = interacoes.filter(i => Number(i.classificacao))
  const totalAval = comClassificacao.length
  const mediaAval = totalAval ? comClassificacao.reduce((s, i) => s + Number(i.classificacao), 0) / totalAval : 0

  const interacoesVisiveis = isAutor
    ? interacoes
    : interacoes.filter(i => i.autorUid === user.uid)

  async function enviarPost(e) {
    e.preventDefault()
    setPostErro(null); setPostSucesso(null)
    if (!postConteudo.trim()) { setPostErro("O post não pode estar vazio."); return }
    await criarPostComunidade(id, {
      conteudo: postConteudo.trim(),
      autorUid: user.uid,
      autorNome: `${userProfile.primeiroNome} ${userProfile.apelido}`,
      autorEmail: userProfile.email,
    })
    setPostConteudo("")
    setPostSucesso("Post publicado!")
    carregar()
  }

  async function enviarInteracao(e) {
    e.preventDefault()
    setErro(null); setSucesso(null)
    const v = validarInteracao({ conteudo })
    if (Object.keys(v).length > 0) { setErro(v.conteudo); return }
    await criarInteracao(id, {
      conteudo: conteudo.trim(),
      classificacao: Number(classificacao),
      autorUid: user.uid,
      autorNome: `${userProfile.primeiroNome} ${userProfile.apelido}`,
      autorEmail: userProfile.email,
    })
    setConteudo("")
    setClassificacao(5)
    setSucesso("Avaliação enviada!")
    carregar()
  }

  return (
    <>
      <div className="detail-hero">
        <img src={imagemPercurso(percurso)} alt={percurso.nome} onError={onImgError} />
        <div className="detail-hero-overlay">
          <span className="trail-type-tag" style={{ position: "static", alignSelf: "flex-start", marginBottom: 10 }}>{percurso.tipo}</span>
          <h1 className="detail-hero-title">{percurso.nome}</h1>
          <p className="detail-hero-sub">📍 {percurso.localizacao} · {percurso.dificuldade}</p>
          <div style={{ marginTop: 8 }}>
            <Rating media={mediaAval} total={totalAval} size="md" />
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 22, flexWrap: "wrap" }}>
        <Link to="/dashboard" className="btn btn-secondary">← Voltar</Link>
        {isAutor && <Link to={`/percurso/${id}/editar`} className="btn btn-dark">Editar percurso</Link>}
      </div>

      <div className="detail-grid">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>Detalhes</h3>
          <p>{percurso.descricao}</p>
          <div className="detail-prop"><span>Localização</span><strong>{percurso.localizacao}</strong></div>
          <div className="detail-prop"><span>Tipo</span><strong>{percurso.tipo}</strong></div>
          <div className="detail-prop"><span>Dificuldade</span><strong>{percurso.dificuldade}</strong></div>
          <div className="detail-prop"><span>Distância</span><strong>{Number(percurso.distancia).toFixed(1)} km</strong></div>
          <div className="detail-prop"><span>Duração estimada</span><strong>{percurso.duracao} min</strong></div>
          <div className="detail-prop"><span>Gratuito</span><strong>{percurso.gratuito ? "Sim" : "Não"}</strong></div>
          <div className="detail-prop"><span>Publicado em</span><strong>{formatarData(percurso.criadoEm)}</strong></div>
          <div className="detail-prop"><span>Autor</span><strong>{percurso.autorNome} ({percurso.autorEmail})</strong></div>
          <MapaLocalizacao localizacao={percurso.localizacao} />
        </div>

        <div className="card">
          <div className="tabs">
            <button className={`tab-btn${tab === "avaliacoes" ? " active" : ""}`} onClick={() => setTab("avaliacoes")}>
              Avaliações {totalAval > 0 && <span className="tab-count">{totalAval}</span>}
            </button>
            <button className={`tab-btn${tab === "comunidade" ? " active" : ""}`} onClick={() => setTab("comunidade")}>
              Comunidade {postsComunidade.length > 0 && <span className="tab-count">{postsComunidade.length}</span>}
            </button>
          </div>

          {tab === "avaliacoes" && (
            <>
              {!isAutor && (
                <form onSubmit={enviarInteracao} style={{ marginBottom: 18 }}>
                  {erro && <div className="alert alert-error">{erro}</div>}
                  {sucesso && <div className="alert alert-success">{sucesso}</div>}
                  <div className="form-field" style={{ marginBottom: 12 }}>
                    <label>Classificação</label>
                    <select value={classificacao} onChange={e => setClassificacao(e.target.value)}>
                      {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{estrelas(n)} ({n})</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Comentário</label>
                    <textarea value={conteudo} onChange={e => setConteudo(e.target.value)}
                      placeholder="Conta como foi a tua experiência neste percurso..." />
                  </div>
                  <button className="btn btn-primary btn-sm" type="submit" style={{ marginTop: 10 }}>Enviar</button>
                </form>
              )}
              {interacoesVisiveis.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.88rem" }}>
                  {isAutor ? "Ainda não há avaliações sobre este percurso." : "Ainda não deixaste nenhuma avaliação."}
                </p>
              ) : (
                interacoesVisiveis.map(i => (
                  <div className="interaction" key={i.id}>
                    <div className="interaction-meta">
                      {formatarData(i.criadoEm)} · <strong>{i.autorNome}</strong> ({i.autorEmail})
                    </div>
                    {i.classificacao != null && (
                      <div style={{ color: "#e8893a", marginBottom: 4 }}>{estrelas(i.classificacao)}</div>
                    )}
                    <div>{i.conteudo}</div>
                  </div>
                ))
              )}
            </>
          )}

          {tab === "comunidade" && (
            <>
              <form onSubmit={enviarPost} style={{ marginBottom: 18 }}>
                {postErro && <div className="alert alert-error">{postErro}</div>}
                {postSucesso && <div className="alert alert-success">{postSucesso}</div>}
                <div className="form-field">
                  <label>Partilha uma dica, pergunta ou experiência</label>
                  <textarea value={postConteudo} onChange={e => setPostConteudo(e.target.value)}
                    placeholder="Ex: Qual o melhor calçado para este percurso? Existe sítio para piquenique?" />
                </div>
                <button className="btn btn-primary btn-sm" type="submit" style={{ marginTop: 10 }}>Publicar</button>
              </form>
              {postsComunidade.length === 0 ? (
                <p className="muted" style={{ fontSize: "0.88rem" }}>Ainda não há posts na comunidade. Sê o primeiro!</p>
              ) : (
                postsComunidade.map(p => (
                  <div className="interaction" key={p.id}>
                    <div className="interaction-meta">
                      {formatarData(p.criadoEm)} · <strong>{p.autorNome}</strong> ({p.autorEmail})
                    </div>
                    <div>{p.conteudo}</div>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </>
  )
}
