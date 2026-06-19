import { db } from "../firebase/firebase"
import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp,
} from "firebase/firestore"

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

export async function criarPercurso(dados) {
  const ref = await addDoc(collection(db, "percursos"), {
    ...dados,
    distancia: Number(dados.distancia),
    duracao: Number(dados.duracao),
    criadoEm: serverTimestamp(),
  })
  return ref.id
}

export async function getPercurso(id) {
  const snap = await getDoc(doc(db, "percursos", id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export async function getTodosPercursos() {
  const snap = await getDocs(query(collection(db, "percursos"), orderBy("criadoEm", "desc")))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function getPercursosDoUtilizador(uid) {
  const snap = await getDocs(query(collection(db, "percursos"), where("autorUid", "==", uid)))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export async function atualizarPercurso(id, dados) {
  const patch = { ...dados }
  if (patch.distancia !== undefined) patch.distancia = Number(patch.distancia)
  if (patch.duracao !== undefined) patch.duracao = Number(patch.duracao)
  await updateDoc(doc(db, "percursos", id), patch)
}

export async function eliminarPercurso(id) {
  await deleteDoc(doc(db, "percursos", id))
}

export async function contarPercursos(uid) {
  const percs = await getPercursosDoUtilizador(uid)
  return percs.length
}

export async function criarInteracao(percursoId, dados) {
  const ref = await addDoc(collection(db, "percursos", percursoId, "interacoes"), {
    ...dados,
    criadoEm: serverTimestamp(),
  })
  return ref.id
}

export async function getInteracoes(percursoId) {
  const snap = await getDocs(
    query(collection(db, "percursos", percursoId, "interacoes"), orderBy("criadoEm", "desc"))
  )
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}
