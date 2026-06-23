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
  home: <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" /></>,
  list: <><path d="M8 6h13" /><path d="M8 12h13" /><path d="M8 18h13" /><circle cx="3.5" cy="6" r="1" /><circle cx="3.5" cy="12" r="1" /><circle cx="3.5" cy="18" r="1" /></>,
  star: <><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 4-6 8-6s8 2 8 6" /></>,
  users: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>,
  chat: <><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></>,
}

export default function Layout({ children }) {
  const { user, userProfile, isAdmin, logout } = useAuth()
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
    { to: "/dashboard", label: "Explorar", icon: icons.home },
    { to: "/os-meus-percursos", label: "Os Meus", icon: icons.list },
    { to: "/favoritos", label: "Favoritos", icon: icons.star },
    { to: "/perfil", label: "Perfil", icon: icons.user },
    ...(isAdmin ? [
      { to: "/utilizadores", label: "Utilizadores", icon: icons.users },
      { to: "/comunidade", label: "Comunidade", icon: icons.chat },
    ] : []),
  ]

  const isActive = (to) => location.pathname === to

  return (
    <div className="app-shell">
      <header className="app-header">
        <Link to="/dashboard" className="app-logo">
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
          <span className="app-greeting">Olá, <strong>{userProfile ? `${userProfile.primeiroNome} ${userProfile.apelido}` : ""}</strong></span>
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
        <Link to="/dashboard" className={`bottom-nav-item${isActive("/dashboard") ? " active" : ""}`}>
          <Icon d={icons.home} /><span>Explorar</span>
        </Link>
        <Link to="/os-meus-percursos" className={`bottom-nav-item${isActive("/os-meus-percursos") ? " active" : ""}`}>
          <Icon d={icons.list} /><span>Os Meus</span>
        </Link>
        <div className="bottom-nav-fab"><Link to="/percurso/novo">+</Link></div>
        <Link to="/favoritos" className={`bottom-nav-item${isActive("/favoritos") ? " active" : ""}`}>
          <Icon d={icons.star} /><span>Favoritos</span>
        </Link>
        <Link to="/perfil" className={`bottom-nav-item${isActive("/perfil") ? " active" : ""}`}>
          <Icon d={icons.user} /><span>Perfil</span>
        </Link>
      </nav>
    </div>
  )
}
