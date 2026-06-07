import { db } from "../firebase/firebase"
import { doc, getDoc, getDocs, collection, updateDoc, deleteDoc } from "firebase/firestore"


export async function getUtilizador(uid) {
  const snap = await getDoc(doc(db, "users", uid))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function getTodosUtilizadores() {
  const snap = await getDocs(collection(db, "users"))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function atualizarUtilizador(uid, dados) {
  await updateDoc(doc(db, "users", uid), dados)
}

export async function eliminarUtilizador(uid) {
  await deleteDoc(doc(db, "users", uid))
}

export async function contarPercursos(uid) {
  try {
    const snap = await getDocs(collection(db, "percursos"))
    return snap.docs.filter(d => d.data().autorUid === uid).length
  } catch {
    return 0
  }
}
