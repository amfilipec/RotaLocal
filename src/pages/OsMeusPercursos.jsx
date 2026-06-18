import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercursosDoUtilizador, eliminarPercurso } from "../lib/db"

export default function OsMeusPercursos() {
  const { user } = useAuth()
  const [percursos, setPercursos] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { carregar() }, [])

  async function carregar() {
    setLoading(true)
    setPercursos(await getPercursosDoUtilizador(user.uid))
    setLoading(false)
  }

  async function handleEliminar(id) {
    if (!window.confirm("Eliminar este percurso?")) return
    await eliminarPercurso(id)
    carregar()
  }

  return (
    <>
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1 className="page-title">Os meus percursos</h1>
            <p className="page-sub">Gere os percursos que publicaste.</p>
          </div>
          <Link to="/percurso/novo" className="btn btn-primary">+ Criar percurso</Link>
        </div>
      </div>

      {loading ? (
        <div className="empty">A carregar...</div>
      ) : percursos.length === 0 ? (
        <div className="empty">
          <span className="empty-emoji">🗺️</span>
          <p>Ainda não publicaste nenhum percurso.</p>
          <Link to="/percurso/novo" className="btn btn-primary" style={{ marginTop: 16 }}>Publicar o primeiro</Link>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th className="no-sort">Nome</th>
                <th className="no-sort">Tipo</th>
                <th className="no-sort">Localização</th>
                <th className="no-sort">Distância (km)</th>
                <th className="no-sort">Duração (min)</th>
                <th className="no-sort">Gratuito</th>
                <th className="no-sort"></th>
              </tr>
            </thead>
            <tbody>
              {percursos.map(p => (
                <tr key={p.id}>
                  <td data-label="Nome"><strong>{p.nome}</strong></td>
                  <td data-label="Tipo">{p.tipo}</td>
                  <td data-label="Localização">{p.localizacao}</td>
                  <td data-label="Distância">{Number(p.distancia).toFixed(1)}</td>
                  <td data-label="Duração">{p.duracao}</td>
                  <td data-label="Gratuito">{p.gratuito ? "Sim" : "Não"}</td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => handleEliminar(p.id)}>Eliminar</button>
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
