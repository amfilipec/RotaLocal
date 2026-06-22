import { useState, useEffect, useMemo } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTodosUtilizadores, eliminarUtilizador, definirAdmin, contarPercursos } from "../lib/db"
import { useSort } from "../lib/useSort"

function formatarData(ts) {
  if (!ts) return "—"
  const d = ts.toDate ? ts.toDate() : new Date(ts)
  return d.toLocaleDateString("pt-PT")
}

export default function Utilizadores() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [utilizadores, setUtilizadores] = useState([])
  const [contagens, setContagens] = useState({})
  const [loading, setLoading] = useState(true)
  const [texto, setTexto] = useState("")

  const { sorted, toggleSort, indicator } = useSort(utilizadores, "primeiroNome")

  useEffect(() => {
    if (!isAdmin) { navigate("/dashboard"); return }
    carregar()
  }, [])

  async function carregar() {
    setLoading(true)
    const users = await getTodosUtilizadores()
    const cnts = {}
    await Promise.all(users.map(async u => { cnts[u.uid] = await contarPercursos(u.uid) }))
    setContagens(cnts)
    setUtilizadores(users)
    setLoading(false)
  }

  const visíveis = useMemo(() => {
    const t = texto.trim().toLowerCase()
    if (!t) return sorted
    return sorted.filter(u => `${u.primeiroNome} ${u.apelido} ${u.email}`.toLowerCase().includes(t))
  }, [sorted, texto])

  async function handleAdmin(u) {
    if (!window.confirm(`${u.isAdmin ? "Remover" : "Atribuir"} de administrador a ${u.primeiroNome}?`)) return
    await definirAdmin(u.uid, !u.isAdmin)
    carregar()
  }

  async function handleEliminar(u) {
    if (u.uid === user.uid) { alert("Não podes eliminar a tua própria conta aqui."); return }
    if (!window.confirm(`Eliminar a conta de ${u.primeiroNome} ${u.apelido}? Esta ação é irreversível.`)) return
    await eliminarUtilizador(u.uid)
    carregar()
  }

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1 className="page-title">Utilizadores</h1>
            <p className="page-sub">Gere os utilizadores registados na plataforma.</p>
          </div>
          <input
            style={{ padding: "10px 14px", borderRadius: 12, border: "1px solid var(--line)", fontSize: "0.9rem", fontFamily: "inherit", background: "var(--cream)" }}
            placeholder="Pesquisar..."
            value={texto}
            onChange={e => setTexto(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="empty">A carregar utilizadores...</div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th onClick={() => toggleSort("primeiroNome")}>Nome {indicator("primeiroNome")}</th>
                <th onClick={() => toggleSort("email")}>Email {indicator("email")}</th>
                <th className="no-sort">Percursos</th>
                <th onClick={() => toggleSort("criadoEm")}>Registado {indicator("criadoEm")}</th>
                <th className="no-sort">Tipo Utilizador</th>
                <th className="no-sort">Ações</th>
              </tr>
            </thead>
            <tbody>
              {visíveis.map(u => (
                <tr key={u.uid}>
                  <td data-label="Nome">{u.primeiroNome} {u.apelido}</td>
                  <td data-label="Email">{u.email}</td>
                  <td data-label="Percursos">{contagens[u.uid] ?? "—"}</td>
                  <td data-label="Registado">{formatarData(u.criadoEm)}</td>
                  <td data-label="Tipo Utilizador">
                    <span className={`badge ${u.isAdmin ? "badge-amber" : "badge-grey"}`}>
                      {u.isAdmin ? "Admin" : "Utilizador"}
                    </span>
                  </td>
                  <td data-label="Ações" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Link className="btn btn-secondary btn-sm" to={`/perfil/${u.uid}`}>Ver perfil</Link>
                    <button className="btn btn-secondary btn-sm" onClick={() => handleAdmin(u)}>
                      {u.isAdmin ? "Remover admin" : "Tornar admin"}
                    </button>
                    {u.uid !== user.uid && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(u)}>
                        Eliminar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
