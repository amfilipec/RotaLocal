import { useState } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import "../styles/Auth.css"

function getErrorMessage(code) {
  switch (code) {
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Não existe nenhuma conta com este email."
    case "auth/too-many-requests":
      return "Demasiadas tentativas. Tenta mais tarde."
    default:
      return "Ocorreu um erro. Tenta novamente."
  }
}

export default function RequestResetPassword() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const { resetPassword } = useAuth()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await resetPassword(email)
      setSuccess(true)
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
          <h2 className="auth-left-title">Esqueceste<br />a <em>password?</em></h2>
          <p className="auth-left-sub">Não te preocupes — acontece a todos. Envia-nos o teu email e enviamos as instruções para recuperares o acesso.</p>
          <div className="auth-steps auth-steps-mt">
            {[
              { n: "1", title: "Introduz o teu email", sub: "O email associado à tua conta" },
              { n: "2", title: "Verifica a caixa de entrada", sub: "Receberás um link em instantes" },
              { n: "3", title: "Define uma nova password", sub: "Segura e fácil de lembrar" },
            ].map(s => (
              <div key={s.n} className="auth-step">
                <div className="auth-step-num">{s.n}</div>
                <div className="auth-step-text">
                  <strong>{s.title}</strong>
                  <span>{s.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="auth-left-footer">© 2025 RotaLocal. Todos os direitos reservados.</p>
      </div>

      <div className="auth-right">
        <div className="auth-form-wrap">
          <h1 className="auth-form-title">Recuperar acesso</h1>
          <p className="auth-form-sub">Introduz o teu email e enviamos um link para redefires a password.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          {success ? (
            <div className="auth-success">
              <div className="auth-success-icon">📬</div>
              <p className="auth-success-title">Email enviado!</p>
              <p className="auth-success-sub">
                Verifica a tua caixa de entrada em <strong>{email}</strong>.<br />
                Não te esqueças de verificar o spam.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="auth-field">
                <label className="auth-label" htmlFor="email">Endereço de email</label>
                <input
                  className="auth-input" id="email" name="email" type="email"
                  placeholder="exemplo@email.com"
                  value={email} onChange={e => setEmail(e.target.value)} required
                />
              </div>
              <button className="auth-submit-btn" type="submit" disabled={loading}>
                {loading ? <><div className="auth-spinner" /> A enviar...</> : "Enviar link de recuperação →"}
              </button>
            </form>
          )}

          <p className="auth-footer-text">
            Afinal lembras-te?{" "}
            <Link to="/login">Voltar ao login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
