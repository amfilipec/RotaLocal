import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import "../styles/Auth.css"

function getErrorMessage(code) {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email ou password incorretos."
    case "auth/too-many-requests":
      return "Demasiadas tentativas. Tenta mais tarde."
    case "auth/user-disabled":
      return "Esta conta foi desativada."
    default:
      return "Ocorreu um erro. Tenta novamente."
  }
}

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await login(form.email, form.password)
    } catch (err) {
      setError(getErrorMessage(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      {/* LEFT */}
      <div className="auth-left">
        <div className="auth-left-blob" />
        <Link to="/" className="auth-logo"><span>Rota</span>Local</Link>
        <div className="auth-left-content">
          <h2 className="auth-left-title">Bem-vindo<br />de <em>volta!</em></h2>
          <p className="auth-left-sub">Novas aventuras à tua espera. Entra e continua a explorar os melhores percursos da comunidade.</p>
          <div className="auth-float-card">
            <div className="auth-float-card-pet">🥾</div>
            <div className="auth-float-card-name">Trilho do Gerês</div>
            <div className="auth-float-card-breed">Trilho pedestre · Difícil</div>
            <div className="auth-float-card-row"><span>Distância</span><strong>12.3 km</strong></div>
            <div className="auth-float-card-row"><span>Avaliação</span><strong className="healthy">★ 4.9</strong></div>
          </div>
        </div>
        <p className="auth-left-footer">© 2025 RotaLocal. Todos os direitos reservados.</p>
      </div>

      {/* RIGHT */}
      <div className="auth-right">
        <div className="auth-form-wrap">
          <h1 className="auth-form-title">Entrar</h1>
          <p className="auth-form-sub">Introduz as tuas credenciais para aceder à conta.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          <form onSubmit={onSubmit}>
            <div className="auth-field">
              <label className="auth-label" htmlFor="email">Endereço de email</label>
              <input
                className="auth-input" id="email" name="email" type="email"
                placeholder="exemplo@email.com"
                value={form.email} onChange={handleChange} required
              />
            </div>
            <div className="auth-field">
              <label className="auth-label" htmlFor="password">Password</label>
              <input
                className="auth-input" id="password" name="password" type="password"
                placeholder="A tua password"
                value={form.password} onChange={handleChange} required
              />
            </div>
            <button className="auth-submit-btn" type="submit" disabled={loading}>
              {loading ? <><div className="auth-spinner" /> A entrar...</> : "Entrar na conta →"}
            </button>
          </form>

          <Link to="/reset-password" style={{ display: "block", textAlign: "right", fontSize: "0.82rem", color: "#c97b2e", textDecoration: "none", marginTop: 8, marginBottom: 4 }}>Esqueceste a password?</Link>

          <div className="auth-divider">ou</div>

          <p className="auth-footer-text">
            Não tens conta?{" "}
            <Link to="/register">Cria uma gratuitamente</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
