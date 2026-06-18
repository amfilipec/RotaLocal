import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { criarPercurso } from "../lib/db"
import PercursoForm from "../components/PercursoForm"

export default function NovoPercurso() {
  const { user, userProfile } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(form) {
    await criarPercurso({
      ...form,
      autorUid: user.uid,
      autorNome: `${userProfile.primeiroNome} ${userProfile.apelido}`,
      autorEmail: userProfile.email,
    })
    navigate("/os-meus-percursos")
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">Publicar Percurso</h1>
          <p className="page-sub">Partilha um novo roteiro com a comunidade.</p>
        </div>
      </div>
      <PercursoForm onSubmit={handleSubmit} submitLabel="Guardar" onCancel={() => navigate(-1)} />
    </>
  )
}
