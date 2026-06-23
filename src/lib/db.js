import { db } from "../firebase/firebase"
import {
  collection, doc, addDoc, getDoc, getDocs, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp, arrayUnion, arrayRemove, collectionGroup,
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

export async function definirAdmin(uid, isAdmin) {
  await updateDoc(doc(db, "users", uid), { isAdmin })
}

export async function eliminarUtilizador(uid) {
  const percs = await getPercursosDoUtilizador(uid)
  await Promise.all(percs.map(p => deleteDoc(doc(db, "percursos", p.id))))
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

export async function getAvaliacoesResumo() {
  const resumo = {}
  try {
    const snap = await getDocs(collectionGroup(db, "interacoes"))
    snap.docs.forEach(d => {
      const pid = d.ref.parent.parent?.id
      const cls = Number(d.data().classificacao)
      if (!pid || !cls) return
      if (!resumo[pid]) resumo[pid] = { soma: 0, total: 0 }
      resumo[pid].soma += cls
      resumo[pid].total += 1
    })
  } catch {
    return {}
  }
  const final = {}
  Object.entries(resumo).forEach(([pid, { soma, total }]) => {
    final[pid] = { media: soma / total, total }
  })
  return final
}

export async function criarPostComunidade(percursoId, dados) {
  const ref = await addDoc(collection(db, "percursos", percursoId, "comunidade"), {
    ...dados,
    criadoEm: serverTimestamp(),
  })
  return ref.id
}

export async function getTodosPostsComunidade() {
  try {
    const snap = await getDocs(collectionGroup(db, "comunidade"))
    return snap.docs
      .map(d => ({ id: d.id, percursoId: d.ref.parent.parent?.id, ...d.data() }))
      .sort((a, b) => {
        const ta = a.criadoEm?.toDate?.() ?? new Date(0)
        const tb = b.criadoEm?.toDate?.() ?? new Date(0)
        return tb - ta
      })
  } catch {
    return []
  }
}

export async function eliminarPostComunidade(percursoId, postId) {
  await deleteDoc(doc(db, "percursos", percursoId, "comunidade", postId))
}

export async function editarPostComunidade(percursoId, postId, conteudo) {
  await updateDoc(doc(db, "percursos", percursoId, "comunidade", postId), { conteudo })
}

export async function getPostsComunidade(percursoId) {
  const snap = await getDocs(collection(db, "percursos", percursoId, "comunidade"))
  return snap.docs
    .map(d => ({ id: d.id, ...d.data() }))
    .sort((a, b) => {
      const ta = a.criadoEm?.toDate?.() ?? new Date(0)
      const tb = b.criadoEm?.toDate?.() ?? new Date(0)
      return ta - tb
    })
}

export async function adicionarFavorito(uid, percursoId) {
  await updateDoc(doc(db, "users", uid), { favoritos: arrayUnion(percursoId) })
}

export async function removerFavorito(uid, percursoId) {
  await updateDoc(doc(db, "users", uid), { favoritos: arrayRemove(percursoId) })
}
