import { useState, useEffect } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { getPercurso, atualizarPercurso } from "../lib/db"
import PercursoForm from "../components/PercursoForm"

export default function EditarPercurso() {
  const { id } = useParams()
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [percurso, setPercurso] = useState(null)
  const [loading, setLoading] = useState(true)
  const [erro, setErro] = useState(null)

  useEffect(() => {
    carregar()
  }, [id])

  async function carregar() {
    setLoading(true)
    const p = await getPercurso(id)
    if (!p) { setErro("Percurso não encontrado."); setLoading(false); return }
    if (p.autorUid !== user.uid && !isAdmin) { setErro("Não tens permissão para editar este percurso."); setLoading(false); return }
    setPercurso(p)
    setLoading(false)
  }

  async function handleSubmit(form) {
    await atualizarPercurso(id, form)
    navigate("/os-meus-percursos")
  }

  if (loading) return <div className="empty">A carregar...</div>
  if (erro) return <div className="alert alert-error">{erro}</div>

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Editar Percurso</h1>
          <p className="page-sub">Atualiza os detalhes do percurso.</p>
        </div>
      </div>
      <PercursoForm
        inicial={percurso}
        onSubmit={handleSubmit}
        submitLabel="Guardar alterações"
        onCancel={() => navigate(-1)}
      />
    </>
  )
}
