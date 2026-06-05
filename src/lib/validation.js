export function calcularIdade(dataNascimento) {
  if (!dataNascimento) return null
  const hoje = new Date()
  const nasc = new Date(dataNascimento)
  let idade = hoje.getFullYear() - nasc.getFullYear()
  const m = hoje.getMonth() - nasc.getMonth()
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--
  return idade
}

export function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim())
}

export function validarPassword(password) {
  const p = String(password || "")
  if (p.length < 6) return false
  const temLetra = /[a-zA-Z]/.test(p)
  const temNumero = /[0-9]/.test(p)
  const temEspecial = /[^a-zA-Z0-9]/.test(p)
  return temLetra && temNumero && temEspecial
}

export function validarUtilizador(dados, { exigirPassword = true } = {}) {
  const erros = {}
  const { email, password, confirmPassword, primeiroNome, apelido, dataNascimento } = dados

  if (!email?.trim()) erros.email = "O email é obrigatório."
  else if (!validarEmail(email)) erros.email = "Formato de email inválido."

  if (!primeiroNome?.trim()) erros.primeiroNome = "O primeiro nome é obrigatório."
  else if (primeiroNome.trim().length < 2) erros.primeiroNome = "Mínimo 2 caracteres."

  if (!apelido?.trim()) erros.apelido = "O apelido é obrigatório."
  else if (apelido.trim().length < 2) erros.apelido = "Mínimo 2 caracteres."

  if (!dataNascimento) {
    erros.dataNascimento = "A data de nascimento é obrigatória."
  } else {
    const idade = calcularIdade(dataNascimento)
    if (idade < 18 || idade > 120) erros.dataNascimento = "A idade deve estar entre 18 e 120 anos."
  }

  if (exigirPassword) {
    if (!password) erros.password = "A password é obrigatória."
    else if (!validarPassword(password)) erros.password = "Mín. 6 caracteres, com letras, números e um caráter especial."
    if (confirmPassword !== undefined && password !== confirmPassword) {
      erros.confirmPassword = "As passwords não coincidem."
    }
  } else if (password) {
    if (!validarPassword(password)) erros.password = "Mín. 6 caracteres, com letras, números e um caráter especial."
    if (confirmPassword !== undefined && password !== confirmPassword) {
      erros.confirmPassword = "As passwords não coincidem."
    }
  }

  return erros
}

export function validarPercurso(dados) {
  const erros = {}
  const { nome, descricao, localizacao, distancia, duracao, dificuldade } = dados

  if (!nome?.trim()) erros.nome = "O nome do percurso é obrigatório."
  else if (nome.trim().length < 3) erros.nome = "Mínimo 3 caracteres."

  if (!descricao?.trim()) erros.descricao = "A descrição é obrigatória."
  else if (descricao.trim().length < 10) erros.descricao = "Mínimo 10 caracteres."

  if (!localizacao?.trim()) erros.localizacao = "A localização é obrigatória."

  if (distancia === "" || distancia === null || distancia === undefined) erros.distancia = "A distância é obrigatória."
  else if (isNaN(Number(distancia)) || Number(distancia) <= 0) erros.distancia = "A distância deve ser um número > 0."

  if (duracao === "" || duracao === null || duracao === undefined) erros.duracao = "A duração é obrigatória."
  else if (isNaN(Number(duracao)) || Number(duracao) <= 0) erros.duracao = "A duração deve ser um número > 0."

  if (!dificuldade?.trim()) erros.dificuldade = "A dificuldade é obrigatória."

  return erros
}

export function validarInteracao(dados) {
  const erros = {}
  if (!dados.conteudo?.trim()) erros.conteudo = "O comentário não pode estar vazio."
  return erros
}

export const TIPOS_PERCURSO = ["Trilho pedestre", "Rota de bicicleta", "BTT", "Passeio urbano", "Corrida", "Caminhada na natureza", "Outro"]
export const DIFICULDADES = ["Fácil", "Moderado", "Difícil"]
