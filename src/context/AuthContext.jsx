import { createContext, useState, useEffect, useContext, useRef, useCallback } from "react"
import { auth, db } from "../firebase/firebase"
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signOut, sendPasswordResetEmail, updatePassword, reauthenticateWithCredential,
  EmailAuthProvider, confirmPasswordReset, verifyPasswordResetCode,
} from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"

const AuthContext = createContext(null)

const SESSAO_MINUTOS_DEFAULT = 60

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userProfile, setUserProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const timerRef = useRef(null)

  const sessaoMsRef = useRef(SESSAO_MINUTOS_DEFAULT * 60 * 1000)

  const logout = useCallback(async () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    return signOut(auth)
  }, [])

  const reiniciarTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (!auth.currentUser) return
    timerRef.current = setTimeout(() => { logout() }, sessaoMsRef.current)
  }, [logout])

  const definirTempoSessao = useCallback((minutos) => {
    const m = Number(minutos) > 0 ? Number(minutos) : SESSAO_MINUTOS_DEFAULT
    sessaoMsRef.current = m * 60 * 1000
    reiniciarTimer()
  }, [reiniciarTimer])

  async function login(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    return cred
  }

  async function register(dados) {
    const { email, password, primeiroNome, apelido, dataNascimento, telefone = "" } = dados
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await setDoc(doc(db, "users", cred.user.uid), {
      uid: cred.user.uid,
      email,
      primeiroNome,
      apelido,
      dataNascimento,
      telefone,
      isAdmin: false,
      favoritos: [],
      sessaoMinutos: SESSAO_MINUTOS_DEFAULT,
    })
    return cred
  }

  async function changePassword(currentPassword, newPassword) {
    const credential = EmailAuthProvider.credential(auth.currentUser.email, currentPassword)
    await reauthenticateWithCredential(auth.currentUser, credential)
    return updatePassword(auth.currentUser, newPassword)
  }

  async function confirmReset(oobCode, newPassword) {
    await verifyPasswordResetCode(auth, oobCode)
    return confirmPasswordReset(auth, oobCode, newPassword)
  }

  async function resetPassword(email) {
    return sendPasswordResetEmail(auth, email)
  }

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return
    const docUser = await getDoc(doc(db, "users", auth.currentUser.uid))
    const perfil = docUser.exists() ? { id: docUser.id, ...docUser.data() } : null
    setUserProfile(perfil)

    definirTempoSessao(perfil?.sessaoMinutos)
  }, [definirTempoSessao])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser)
      if (firebaseUser) {
        const docUser = await getDoc(doc(db, "users", firebaseUser.uid))
        const perfil = docUser.exists() ? { id: docUser.id, ...docUser.data() } : null
        setUserProfile(perfil)
        definirTempoSessao(perfil?.sessaoMinutos)
      } else {
        setUserProfile(null)
        if (timerRef.current) clearTimeout(timerRef.current)
      }
      setLoading(false)
    })
    return () => {
      unsub()
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [definirTempoSessao])

  useEffect(() => {
    if (!user) return
    const eventos = ["mousedown", "keydown", "scroll", "touchstart", "click"]
    const aoInteragir = () => reiniciarTimer()
    eventos.forEach(ev => window.addEventListener(ev, aoInteragir, { passive: true }))
    return () => eventos.forEach(ev => window.removeEventListener(ev, aoInteragir))
  }, [user, reiniciarTimer])

  const value = {
    user, userProfile, loading,
    isAdmin: !!userProfile?.isAdmin,
    sessaoMinutos: userProfile?.sessaoMinutos ?? SESSAO_MINUTOS_DEFAULT,
    login, register, logout, resetPassword, changePassword, confirmReset,
    refreshProfile, definirTempoSessao,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
