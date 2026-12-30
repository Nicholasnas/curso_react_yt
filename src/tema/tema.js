const CHAVE = 'tema'

export const TEMAS = [
  { id: 'padrao', nome: 'Gray' },
  { id: 'claro', nome: 'Light' },
  { id: 'escuro', nome: 'Dark' },
  { id: 'dracula', nome: 'Dracula' },
]

export const TEMA_PADRAO = TEMAS[0].id

export const normalizarTema = (raw) => (TEMAS.some(({ id }) => id === raw) ? raw : TEMA_PADRAO)

export function carregarTema(storage) {
  try {
    return normalizarTema(JSON.parse(storage.getItem(CHAVE)))
  } catch {
    return TEMA_PADRAO
  }
}

export function salvarTema(storage, tema) {
  try {
    storage.setItem(CHAVE, JSON.stringify(tema))
    return true
  } catch (erro) {
    console.error('Não foi possível salvar o tema escolhido.', erro)
    return false
  }
}

export function aplicarTema(tema, pagina = document) {
  pagina.documentElement.dataset.tema = tema
  const fundo = getComputedStyle(pagina.body).backgroundColor
  // A barra do celular acompanha o fundo do app
  if (fundo) pagina.querySelector('meta[name="theme-color"]')?.setAttribute('content', fundo)
}
