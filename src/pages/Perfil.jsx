import { useState, useEffect } from "react"
import { Link, useParams } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getUtilizador, contarPercursos } from "../lib/db"
import { calcularIdade } from "../lib/validation"

export default function Perfil() {
  const { uid } = useParams()
  const { user, userProfile, isAdmin } = useAuth()
  const [perfil, setPerfil] = useState(null)
  const [numPercursos, setNumPercursos] = useState(0)
  const [loading, setLoading] = useState(true)

  const alvoUid = uid || user.uid
  const proprio = alvoUid === user.uid

  useEffect(() => { carregar() }, [alvoUid])

  async function carregar() {
    setLoading(true)
    const p = proprio ? userProfile : await getUtilizador(alvoUid)
    setPerfil(p)
    setNumPercursos(await contarPercursos(alvoUid))
    setLoading(false)
  }

  if (loading) return <div className="empty">A carregar...</div>
  if (!perfil) return <div className="alert alert-error">Utilizador não encontrado.</div>

  const podeEditar = proprio || isAdmin

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">{proprio ? "O Meu Perfil" : "Perfil do Utilizador"}</h1>
          <p className="page-sub">{perfil.primeiroNome} {perfil.apelido}</p>
        </div>
        {podeEditar && (
          <Link to={proprio ? "/perfil/editar" : `/perfil/${alvoUid}/editar`} className="btn btn-primary">Editar</Link>
        )}
      </div>

      <div className="card" style={{ maxWidth: 560 }}>
        <div className="detail-prop"><span>Primeiro Nome</span><strong>{perfil.primeiroNome}</strong></div>
        <div className="detail-prop"><span>Apelido</span><strong>{perfil.apelido}</strong></div>
        <div className="detail-prop"><span>Email</span><strong>{perfil.email}</strong></div>
        <div className="detail-prop"><span>Data de Nascimento</span><strong>{perfil.dataNascimento}</strong></div>
        <div className="detail-prop"><span>Idade</span><strong>{calcularIdade(perfil.dataNascimento)} anos</strong></div>
        {perfil.telefone && <div className="detail-prop"><span>Telefone</span><strong>{perfil.telefone}</strong></div>}
        <div className="detail-prop"><span>Percursos publicados</span><strong>{numPercursos}</strong></div>
        <div className="detail-prop"><span>Tempo de sessão (inatividade)</span><strong>{perfil.sessaoMinutos ?? 60} min</strong></div>
        <div className="detail-prop"><span>Administrador</span><strong>{perfil.isAdmin ? "Sim" : "Não"}</strong></div>
      </div>

      {proprio && (
        <div style={{ marginTop: 18 }}>
          <Link to="/dashboard/change-password" className="btn btn-secondary">Alterar Password</Link>
        </div>
      )}
    </>
  )
}
