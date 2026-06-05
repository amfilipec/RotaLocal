import { useState, useEffect } from "react"
import { Link, useSearchParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import "../styles/Auth.css"

function getErrorMessage(code) {
  switch (code) {
    case "auth/expired-action-code":
      return "Este link expirou. Pede um novo link de recuperação."
    case "auth/invalid-action-code":
      return "Este link é inválido ou já foi utilizado."
    case "auth/weak-password":
      return "A password deve ter pelo menos 6 caracteres."
    case "auth/user-disabled":
      return "Esta conta foi desativada."
    default:
      return "Ocorreu um erro. Tenta novamente."
  }
}

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { confirmReset } = useAuth()
  const oobCode = searchParams.get("oobCode")

  const [form, setForm] = useState({ newPass: "", confirm: "" })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!oobCode) setError("Link inválido. Pede um novo link de recuperação.")
  }, [oobCode])

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  const passwordMismatch = form.confirm && form.newPass !== form.confirm

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    if (form.newPass !== form.confirm) { setError("As passwords não coincidem."); return }
    setLoading(true)
    try {
      await confirmReset(oobCode, form.newPass)
      setSuccess(true)
      setTimeout(() => navigate("/login"), 3000)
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
          <h2 className="auth-left-title">Nova<br /><em>password</em></h2>
          <p className="auth-left-sub">Escolhe uma password segura para proteger a tua conta. Depois podes entrar normalmente.</p>
          <div className="auth-steps auth-steps-mt">
            {[
              { n: "✓", title: "Email verificado", sub: "Link de recuperação válido", verified: true },
              { n: "2", title: "Define a nova password", sub: "Mínimo de 6 caracteres" },
              { n: "3", title: "Entra na tua conta", sub: "Redireccionado automaticamente" },
            ].map((s, i) => (
              <div key={i} className="auth-step">
                <div className={`auth-step-num${s.verified ? " verified" : ""}`}>{s.n}</div>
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
          <h1 className="auth-form-title">Definir password</h1>
          <p className="auth-form-sub">Introduz a tua nova password abaixo.</p>

          {error && <div className="auth-error">⚠️ {error}</div>}

          {success ? (
            <div className="auth-success">
              <div className="auth-success-icon">🎉</div>
              <p className="auth-success-title">Password alterada!</p>
              <p className="auth-success-sub">
                A tua password foi redefinida com sucesso.<br />
                A ser redireccionado para o login...
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="auth-field">
                <label className="auth-label" htmlFor="newPass">Nova password</label>
                <input
                  className="auth-input" id="newPass" name="newPass" type="password"
                  placeholder="Mín. 6 caracteres"
                  value={form.newPass} onChange={handleChange}
                  required disabled={!oobCode}
                />
              </div>
              <div className="auth-field">
                <label className="auth-label" htmlFor="confirm">Confirmar password</label>
                <input
                  className={`auth-input${passwordMismatch ? " error" : ""}`}
                  id="confirm" name="confirm" type="password"
                  placeholder="Repetir nova password"
                  value={form.confirm} onChange={handleChange}
                  required disabled={!oobCode}
                />
                {passwordMismatch && <p className="auth-password-hint">As passwords não coincidem</p>}
              </div>
              <button className="auth-submit-btn" type="submit" disabled={loading || !oobCode}>
                {loading ? <><div className="auth-spinner" /> A guardar...</> : "Guardar nova password →"}
              </button>
            </form>
          )}

          <p className="auth-footer-text">
            <Link to="/login">← Voltar ao login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
