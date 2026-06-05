import { useEffect } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"

export default function FirebaseActionHandler() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    const mode = searchParams.get("mode")
    const oobCode = searchParams.get("oobCode")

    if (mode === "resetPassword" && oobCode) {
      navigate(`/reset-password/confirm?oobCode=${oobCode}`, { replace: true })
    }
  }, [])

  return null
}
