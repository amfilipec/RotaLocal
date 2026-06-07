import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getUtilizador, atualizarUtilizador } from "../lib/db"
import { validarUtilizador } from "../lib/validation"

export default function EditarPerfil() {
  const { uid } = useParams()
  const { user, userProfile, refreshProfile, definirTempoSessao } = useAuth()
  const navigate = useNavigate()

  const alvoUid = uid || user.uid
  const proprio = alvoUid === user.uid

  const [form, setForm] = useState({ primeiroNome: "", apelido: "", email: "", dataNascimento: "", telefone: "", sessaoMinutos: 60 })
  const [erros, setErros] = useState({})
  const [carregado, setCarregado] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [erroGeral, setErroGeral] = useState(null)

  useEffect(() => {
    async function carregar() {
      const p = proprio ? userProfile : await getUtilizador(alvoUid)
      if (p) setForm({
        primeiroNome: p.primeiroNome || "", apelido: p.apelido || "",
        email: p.email || "", dataNascimento: p.dataNascimento || "", telefone: p.telefone || "",
        sessaoMinutos: p.sessaoMinutos ?? 60,
      })
      setCarregado(true)
    }
    carregar()
  }, [alvoUid, proprio, userProfile])

  const change = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setErroGeral(null)
    const v = validarUtilizador({ ...form, password: "" }, { exigirPassword: false })
    delete v.password; delete v.confirmPassword
    setErros(v)
    if (Object.keys(v).length > 0) return

    const sessao = Number(form.sessaoMinutos)
    if (!Number.isFinite(sessao) || sessao <= 0) {
      setErros(prev => ({ ...prev, sessaoMinutos: "Indica um valor em minutos maior que 0." }))
      return
    }

    setSubmitting(true)
    try {
      await atualizarUtilizador(alvoUid, {
        primeiroNome: form.primeiroNome.trim(),
        apelido: form.apelido.trim(),
        dataNascimento: form.dataNascimento,
        telefone: form.telefone,
        sessaoMinutos: sessao,
      })
      if (proprio) {
        await refreshProfile()
        definirTempoSessao(sessao)
        navigate("/dashboard")
      }
      else navigate("/utilizadores")
    } catch {
      setErroGeral("Não foi possível guardar as alterações.")
    } finally {
      setSubmitting(false)
    }
  }

  if (!carregado) return <div className="empty">A carregar...</div>

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">{proprio ? "Editar Perfil" : "Editar Utilizador"}</h1>
          <p className="page-sub">Atualiza os dados {proprio ? "da tua conta" : "deste utilizador"}.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card" style={{ maxWidth: 640 }}>
        {erroGeral && <div className="alert alert-error">{erroGeral}</div>}
        <div className="form-grid">
          <div className="form-field">
            <label>Primeiro Nome *</label>
            <input name="primeiroNome" className={erros.primeiroNome ? "error" : ""} value={form.primeiroNome} onChange={change} />
            {erros.primeiroNome && <span className="field-error">{erros.primeiroNome}</span>}
          </div>
          <div className="form-field">
            <label>Apelido *</label>
            <input name="apelido" className={erros.apelido ? "error" : ""} value={form.apelido} onChange={change} />
            {erros.apelido && <span className="field-error">{erros.apelido}</span>}
          </div>
          <div className="form-field">
            <label>Email</label>
            <input value={form.email} disabled style={{ background: "#f4ece2" }} />
          </div>
          <div className="form-field">
            <label>Telefone</label>
            <input name="telefone" value={form.telefone} onChange={change} />
          </div>
          <div className="form-field">
            <label>Data de Nascimento *</label>
            <input name="dataNascimento" type="date" className={erros.dataNascimento ? "error" : ""} value={form.dataNascimento} onChange={change} />
            {erros.dataNascimento && <span className="field-error">{erros.dataNascimento}</span>}
          </div>
          <div className="form-field full">
            <label>Tempo de sessão por inatividade (minutos)</label>
            <input name="sessaoMinutos" type="number" min="1" className={erros.sessaoMinutos ? "error" : ""} value={form.sessaoMinutos} onChange={change} placeholder="60" />
            <span className="field-hint">A sessão termina automaticamente após este tempo sem qualquer atividade.</span>
            {erros.sessaoMinutos && <span className="field-error">{erros.sessaoMinutos}</span>}
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? "A guardar..." : "Atualizar"}</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancelar</button>
        </div>
      </form>
    </>
  )
}
