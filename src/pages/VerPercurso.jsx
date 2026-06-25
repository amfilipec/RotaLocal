import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercurso, getInteracoes, criarInteracao, criarPostComunidade, eliminarPostComunidade, editarPostComunidade } from "../lib/db"
import { db } from "../firebase/firebase"
import { collection, onSnapshot } from "firebase/firestore"
import { validarInteracao } from "../lib/validation"
import { imagemPercurso, onImgError } from "../lib/imagens"
import Rating from "../components/Rating"
import MapaLocalizacao from "../components/MapaLocalizacao"
import FotoUpload from "../components/FotoUpload"
import Lightbox from "../components/Lightbox"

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
  const { user, userProfile, isAdmin } = useAuth()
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
  const [editandoId, setEditandoId] = useState(null)
  const [editConteudo, setEditConteudo] = useState("")
  const [fotosNovas, setFotosNovas] = useState([])
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => { carregar() }, [id])

  useEffect(() => {
    const unsub = onSnapshot(
      collection(db, "percursos", id, "comunidade"),
      snap => {
        const posts = snap.docs
          .map(d => ({ id: d.id, ...d.data({ serverTimestamps: "estimate" }) }))
          .sort((a, b) => {
            const ta = a.criadoEm?.toDate?.() ?? new Date(0)
            const tb = b.criadoEm?.toDate?.() ?? new Date(0)
            return ta - tb
          })
        setPostsComunidade(posts)
      },
      err => { console.error("Comunidade onSnapshot erro:", err) }
    )
    return () => unsub()
  }, [id])

  async function carregar() {
    setLoading(true)
    const p = await getPercurso(id)
    setPercurso(p)
    if (p) setInteracoes(await getInteracoes(id))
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
    setPostErro(null)
    const texto = postConteudo.trim()
    if (!texto) { setPostErro("O post não pode estar vazio."); return }
    setPostConteudo("")
    try {
      await criarPostComunidade(id, {
        conteudo: texto,
        autorUid: user.uid,
        autorNome: `${userProfile.primeiroNome} ${userProfile.apelido}`,
        autorEmail: userProfile.email,
      })
    } catch (err) {
      console.error("Erro ao publicar post:", err)
      setPostErro(`Erro: ${err.message}`)
      setPostConteudo(texto)
    }
  }

  async function apagarPost(postId) {
    if (!window.confirm("Apagar este post?")) return
    await eliminarPostComunidade(id, postId)
  }

  function iniciarEdicao(p) {
    setEditandoId(p.id)
    setEditConteudo(p.conteudo)
  }

  async function guardarEdicao(postId) {
    const texto = editConteudo.trim()
    if (!texto) return
    await editarPostComunidade(id, postId, texto)
    setEditandoId(null)
    setEditConteudo("")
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
      fotos: fotosNovas,
    })
    setConteudo("")
    setClassificacao(5)
    setFotosNovas([])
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
          <MapaLocalizacao localizacao={percurso.localizacao} latitude={percurso.latitude} longitude={percurso.longitude} />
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
                  <div className="form-field">
                    <label>Fotos (opcional, máx. 3)</label>
                    <FotoUpload fotos={fotosNovas} onChange={setFotosNovas} />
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
                    {i.fotos?.length > 0 && (
                      <div className="foto-upload" style={{ marginTop: 8 }}>
                        {i.fotos.map((src, idx) => (
                          <div key={idx} className="foto-thumb" style={{ cursor: "pointer" }}
                            onClick={() => setLightbox({ fotos: i.fotos, indice: idx })}>
                            <img src={src} alt={`foto ${idx + 1}`} />
                          </div>
                        ))}
                      </div>
                    )}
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
                <div className="chat-feed">
                  {postsComunidade.map(p => {
                    const proprio = p.autorUid === user.uid
                    const emEdicao = editandoId === p.id
                    return (
                      <div key={p.id} className={`chat-msg ${proprio ? "chat-msg--own" : "chat-msg--other"}`}>
                        {!proprio && <div className="chat-autor">{p.autorNome}</div>}
                        {emEdicao ? (
                          <div className="chat-edit">
                            <textarea
                              className="chat-edit-area"
                              value={editConteudo}
                              onChange={e => setEditConteudo(e.target.value)}
                              rows={3}
                              autoFocus
                            />
                            <div className="chat-edit-actions">
                              <button className="btn btn-primary btn-sm" onClick={() => guardarEdicao(p.id)}>Guardar</button>
                              <button className="btn btn-secondary btn-sm" onClick={() => setEditandoId(null)}>Cancelar</button>
                            </div>
                          </div>
                        ) : (
                          <div className="chat-bubble">{p.conteudo}</div>
                        )}
                        <div className="chat-meta">
                          {formatarData(p.criadoEm)}
                          {proprio && !emEdicao && (
                            <>
                              <button className="chat-delete-btn" onClick={() => iniciarEdicao(p)} title="Editar post">✎</button>
                              <button className="chat-delete-btn" onClick={() => apagarPost(p.id)} title="Apagar post">✕</button>
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
      {lightbox && (
        <Lightbox
          fotos={lightbox.fotos}
          indiceInicial={lightbox.indice}
          onFechar={() => setLightbox(null)}
        />
      )}
    </>
  )
}
