import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { validarUtilizador } from "../lib/validation"
import "../styles/Auth.css"

function getErrorMessage(code) {
  switch (code) {
    case "auth/email-already-in-use": return "Este email já está registado."
    case "auth/invalid-email": return "Email inválido."
    case "auth/weak-password": return "A password é demasiado fraca."
    default: return "Ocorreu um erro. Tenta novamente."
  }
}

export default function Register() {
  const [form, setForm] = useState({
    primeiroNome: "", apelido: "", email: "", dataNascimento: "",
    telefone: "", password: "", confirmPassword: "",
  })
  const [erros, setErros] = useState({})
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const v = validarUtilizador(form, { exigirPassword: true })
    setErros(v)
    if (Object.keys(v).length > 0) return
    setLoading(true)
    try {
      await register(form)
    } catch (err) {
      setError(getErrorMessage(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-blob" />
        <Link to="/" className="auth-logo"><span>Rota</span>Local</Link>
        <div className="auth-left-content">
          <h2 className="auth-left-title">Começa a tua<br />próxima <em>aventura.</em></h2>
          <p className="auth-left-sub">Junta-te à comunidade RotaLocal e descobre ou partilha os melhores percursos.</p>
        </div>
        <p className="auth-left-footer">© 2025 RotaLocal. Todos os direitos reservados.</p>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <h1 className="auth-form-title">Criar conta</h1>
          <p className="auth-form-sub">Preenche os dados abaixo para começares.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <form onSubmit={onSubmit}>
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">Primeiro nome</label>
                <input className={`auth-input${erros.primeiroNome ? " error" : ""}`} name="primeiroNome"
                  value={form.primeiroNome} onChange={handleChange} placeholder="Maria" />
                {erros.primeiroNome && <p className="auth-password-hint">{erros.primeiroNome}</p>}
              </div>
              <div className="auth-field">
                <label className="auth-label">Apelido</label>
                <input className={`auth-input${erros.apelido ? " error" : ""}`} name="apelido"
                  value={form.apelido} onChange={handleChange} placeholder="Silva" />
                {erros.apelido && <p className="auth-password-hint">{erros.apelido}</p>}
              </div>
            </div>
            <div className="auth-field">
              <label className="auth-label">Endereço de email</label>
              <input className={`auth-input${erros.email ? " error" : ""}`} name="email" type="email"
                value={form.email} onChange={handleChange} placeholder="exemplo@email.com" />
              {erros.email && <p className="auth-password-hint">{erros.email}</p>}
            </div>
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">Data de nascimento</label>
                <input className={`auth-input${erros.dataNascimento ? " error" : ""}`} name="dataNascimento" type="date"
                  value={form.dataNascimento} onChange={handleChange} />
                {erros.dataNascimento && <p className="auth-password-hint">{erros.dataNascimento}</p>}
              </div>
              <div className="auth-field">
                <label className="auth-label">Telefone (opcional)</label>
                <input className="auth-input" name="telefone" value={form.telefone} onChange={handleChange} placeholder="912 345 678" />
              </div>
            </div>
            <div className="auth-field-row">
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <input className={`auth-input${erros.password ? " error" : ""}`} name="password" type="password"
                  value={form.password} onChange={handleChange} placeholder="Mín. 6, letras+nº+especial" />
                {erros.password && <p className="auth-password-hint">{erros.password}</p>}
              </div>
              <div className="auth-field">
                <label className="auth-label">Confirmar</label>
                <input className={`auth-input${erros.confirmPassword ? " error" : ""}`} name="confirmPassword" type="password"
                  value={form.confirmPassword} onChange={handleChange} placeholder="Repetir password" />
                {erros.confirmPassword && <p className="auth-password-hint">{erros.confirmPassword}</p>}
              </div>
            </div>

            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? <><div className="auth-spinner" /> A criar conta...</> : "Criar conta grátis →"}
            </button>
          </form>

          <p className="auth-footer-text">
            Já tens conta? <Link to="/login">Entra aqui</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
