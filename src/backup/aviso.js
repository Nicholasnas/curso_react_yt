const IMPORTADA = 'copia-importada'

export const avisarImportacao = () => window.dispatchEvent(new Event(IMPORTADA))

// Devolve a função que para de ouvir, para usar direto em um efeito
export function ouvirImportacao(aoImportar) {
  window.addEventListener(IMPORTADA, aoImportar)
  return () => window.removeEventListener(IMPORTADA, aoImportar)
}
