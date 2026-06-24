const POR_TIPO = {
  "Trilho pedestre": "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80",
  "Rota de bicicleta": "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&q=80",
  "BTT": "https://images.unsplash.com/photo-1697423878282-0c4bbc3f821a?w=800&q=80",
  "Passeio urbano": "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=80",
  "Corrida": "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=800&q=80",
  "Caminhada na natureza": "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&q=80",
  "Outro": "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=800&q=80",
}

export const IMAGEM_FALLBACK = "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80"

export function imagemPercurso(percurso) {
  if (percurso?.imagem?.trim()) return percurso.imagem.trim()
  return POR_TIPO[percurso?.tipo] || IMAGEM_FALLBACK
}

export function onImgError(e) {
  if (e.currentTarget.dataset.fallback) return
  e.currentTarget.dataset.fallback = "1"
  e.currentTarget.src = IMAGEM_FALLBACK
}

export function comprimirImagem(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error("Erro ao ler ficheiro"))
    reader.onload = (e) => {
      const img = new Image()
      img.onerror = () => reject(new Error("Ficheiro inválido"))
      img.onload = () => {
        const MAX = 900
        let { width, height } = img
        if (width > MAX || height > MAX) {
          if (width > height) { height = Math.round(height * MAX / width); width = MAX }
          else { width = Math.round(width * MAX / height); height = MAX }
        }
        const canvas = document.createElement("canvas")
        canvas.width = width
        canvas.height = height
        canvas.getContext("2d").drawImage(img, 0, 0, width, height)
        let base64 = canvas.toDataURL("image/jpeg", 0.75)
        if (base64.length > 250 * 1024) {
          base64 = canvas.toDataURL("image/jpeg", 0.6)
        }
        resolve(base64)
      }
      img.src = e.target.result
    }
    reader.readAsDataURL(file)
  })
}
