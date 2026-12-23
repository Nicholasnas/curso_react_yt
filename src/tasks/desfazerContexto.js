import { createContext, useContext } from 'react'

export const DesfazerContext = createContext(null)

export function useExcluirTarefa() {
  const excluir = useContext(DesfazerContext)
  if (excluir === null) {
    throw new Error('useExcluirTarefa precisa estar dentro de <DesfazerProvider>')
  }
  return excluir
}
