import { useState, useRef, useEffect } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { eliminarUtilizador } from "../lib/db"
import "../styles/App.css"

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
)
const icons = {
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
}

export default function Layout({ children }) {
  const { user, userProfile, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const close = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false) }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  const inicial = (userProfile?.primeiroNome?.[0] || userProfile?.email?.[0] || "?").toUpperCase()

  async function handleLogout() { await logout(); navigate("/login") }

  async function handleEliminarConta() {
    if (!window.confirm("Tens a certeza que queres eliminar a tua conta?")) return
    try { await eliminarUtilizador(user.uid); await logout(); navigate("/login") }
    catch { alert("Não foi possível eliminar a conta. Volta a iniciar sessão e tenta de novo.") }
  }

  const navItems = [
    { to: "/perfil", label: "Perfil", icon: icons.user },
  ]

  const isActive = (to) => location.pathname === to

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/" className="app-logo">
          <span className="pin">📍</span><span>Rota<span className="brand-accent">Local</span></span>
        </Link>
        <nav className="app-nav">
          {navItems.map(item => (
            <Link key={item.to} to={item.to} className={`app-nav-link${isActive(item.to) ? " active" : ""}`}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="app-header-right">
          <span className="app-greeting">Olá, <strong>{userProfile?.primeiroNome || ""}</strong></span>
          <div className="menu-wrap" ref={menuRef}>
            <button className="menu-btn" onClick={() => setMenuOpen(o => !o)}>
              <div className="avatar">{inicial}</div>
            </button>
            {menuOpen && (
              <div className="menu-dropdown">
                <Link to="/perfil" onClick={() => setMenuOpen(false)}>O Meu Perfil</Link>
                <Link to="/dashboard/change-password" onClick={() => setMenuOpen(false)}>Alterar Password</Link>
                <div className="menu-divider" />
                <button className="danger" onClick={handleEliminarConta}>Eliminar Conta</button>
                <button onClick={handleLogout}>Terminar Sessão</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="app-main">{children}</main>

      <nav className="bottom-nav">
        <Link to="/perfil" className={`bottom-nav-item${isActive("/perfil") ? " active" : ""}`}>
          <Icon d={icons.user} /> Perfil
        </Link>
      </nav>
    </div>
  )
}
