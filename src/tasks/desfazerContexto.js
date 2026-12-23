import { createContext, useContext } from 'react'

export const DesfazerContext = createContext(null)

export function useAcoesComDesfazer() {
  const acoes = useContext(DesfazerContext)
  if (acoes === null) {
    throw new Error('useAcoesComDesfazer precisa estar dentro de <DesfazerProvider>')
  }
  return acoes
}
