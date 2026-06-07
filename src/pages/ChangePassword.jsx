import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { validarPassword } from "../lib/validation"

function getErrorMessage(code) {
  switch (code) {
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "A password atual está incorreta."
    case "auth/weak-password":
      return "A nova password é demasiado fraca."
    case "auth/too-many-requests":
      return "Demasiadas tentativas. Tenta mais tarde."
    default:
      return "Ocorreu um erro. Tenta novamente."
  }
}

export default function ChangePassword() {
  const { changePassword } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ current: "", newPass: "", confirm: "" })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null); setSuccess(false)
    if (form.newPass !== form.confirm) { setError("As passwords não coincidem."); return }
    if (!validarPassword(form.newPass)) {
      setError("A nova password deve ter no mínimo 6 caracteres, com letras, números e um caráter especial.")
      return
    }
    setLoading(true)
    try {
      await changePassword(form.current, form.newPass)
      setSuccess(true)
      setForm({ current: "", newPass: "", confirm: "" })
    } catch (err) {
      setError(getErrorMessage(err.code))
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Alterar Password</h1>
          <p className="page-sub">Atualiza a tua palavra-passe de acesso.</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="card" style={{ maxWidth: 480 }}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">Password alterada com sucesso!</div>}
        <div className="form-field" style={{ marginBottom: 14 }}>
          <label>Password atual</label>
          <input name="current" type="password" value={form.current} onChange={handleChange} required />
        </div>
        <div className="form-field" style={{ marginBottom: 14 }}>
          <label>Nova password</label>
          <input name="newPass" type="password" value={form.newPass} onChange={handleChange} required
            placeholder="Mín. 6, letras + números + especial" />
        </div>
        <div className="form-field">
          <label>Confirmar nova password</label>
          <input name="confirm" type="password" value={form.confirm} onChange={handleChange} required />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? "A guardar..." : "Alterar"}</button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/perfil")}>Voltar</button>
        </div>
      </form>
    </>
  )
}
