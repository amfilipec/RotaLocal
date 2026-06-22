import { useState, useEffect, useMemo } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getTodosUtilizadores, eliminarUtilizador, definirAdmin, contarPercursos } from "../lib/db"
import { useSort } from "../lib/useSort"
import { calcularIdade } from "../lib/validation"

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
  const [idadeMin, setIdadeMin] = useState("")
  const [idadeMax, setIdadeMax] = useState("")
  const [percursosMin, setPercursosMin] = useState("")
  const [percursosMax, setPercursosMax] = useState("")
  const [filtroAdmin, setFiltroAdmin] = useState("")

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
    setUtilizadores(users.map(u => ({ ...u, _percursos: cnts[u.uid] ?? 0 })))
    setLoading(false)
  }

  const visíveis = useMemo(() => {
    return sorted.filter(u => {
      const t = texto.trim().toLowerCase()
      if (t && !`${u.primeiroNome} ${u.apelido} ${u.email}`.toLowerCase().includes(t)) return false

      const idade = calcularIdade(u.dataNascimento)
      if (idadeMin !== "" && (idade == null || idade < Number(idadeMin))) return false
      if (idadeMax !== "" && (idade == null || idade > Number(idadeMax))) return false

      const cnt = contagens[u.uid] ?? 0
      if (percursosMin !== "" && cnt < Number(percursosMin)) return false
      if (percursosMax !== "" && cnt > Number(percursosMax)) return false

      if (filtroAdmin === "sim" && !u.isAdmin) return false
      if (filtroAdmin === "nao" && u.isAdmin) return false

      return true
    })
  }, [sorted, texto, idadeMin, idadeMax, percursosMin, percursosMax, filtroAdmin, contagens])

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
        </div>
      </div>

      <div className="filters">
        <div className="filter-group search" style={{ flex: 1, minWidth: 180 }}>
          <label>Pesquisar</label>
          <input value={texto} onChange={e => setTexto(e.target.value)} placeholder="Nome ou email..." />
        </div>
        <div className="filter-group">
          <label>Idade</label>
          <div className="range-row">
            <input type="number" placeholder="mín" value={idadeMin} onChange={e => setIdadeMin(e.target.value)} />
            <span>–</span>
            <input type="number" placeholder="máx" value={idadeMax} onChange={e => setIdadeMax(e.target.value)} />
          </div>
        </div>
        <div className="filter-group">
          <label>Percursos</label>
          <div className="range-row">
            <input type="number" placeholder="mín" value={percursosMin} onChange={e => setPercursosMin(e.target.value)} />
            <span>–</span>
            <input type="number" placeholder="máx" value={percursosMax} onChange={e => setPercursosMax(e.target.value)} />
          </div>
        </div>
        <div className="filter-group">
          <label>Tipo Utilizador</label>
          <select value={filtroAdmin} onChange={e => setFiltroAdmin(e.target.value)}>
            <option value="">Todos</option>
            <option value="sim">Admin</option>
            <option value="nao">Utilizador</option>
          </select>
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
                <th className="no-sort">Idade</th>
                <th onClick={() => toggleSort("_percursos")}>Percursos {indicator("_percursos")}</th>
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
                  <td data-label="Idade">{calcularIdade(u.dataNascimento) ?? "—"}</td>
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
