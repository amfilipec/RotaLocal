import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

export default function BemVindo() {
  const { user, userProfile, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate("/login")
  }

  const nome = userProfile?.primeiroNome || user?.email || ""

  return (
    <div style={{
      minHeight: "100vh", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center", gap: 20,
      fontFamily: "system-ui, sans-serif", background: "#f6f1e7", padding: 24, textAlign: "center",
    }}>
      <h1 style={{ fontSize: "2rem", color: "#15302a", margin: 0 }}>
        Bem-vindo{nome ? `, ${nome}` : ""}! 🥾
      </h1>
      <p style={{ color: "#6f7d77", maxWidth: 420, margin: 0 }}>
        Iniciaste sessão com sucesso na RotaLocal. O resto da aplicação será adicionado nas próximas fases.
      </p>
      <button onClick={handleLogout} style={{
        border: "none", cursor: "pointer", fontWeight: 600, fontSize: "0.95rem",
        padding: "12px 22px", borderRadius: 999, background: "#e08a3c", color: "#fff",
      }}>
        Terminar sessão
      </button>
    </div>
  )
}
