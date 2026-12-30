import { useEffect, useState } from 'react'
import { comOsDaPessoa } from './storage'

const CARREGANDO = { cartoes: null, falhou: false }

export function useCartoes(carregar, storage) {
  const [estado, setEstado] = useState(CARREGANDO)
  const { cartoes, falhou } = estado

  useEffect(() => {
    if (cartoes !== null || falhou) return undefined
    let ativo = true
    carregar().then(
      (lista) => ativo && setEstado({ cartoes: comOsDaPessoa(lista, storage), falhou: false }),
      (erro) => {
        console.error('Não foi possível carregar os cartões.', erro)
        if (ativo) setEstado({ cartoes: null, falhou: true })
      },
    )
    return () => {
      ativo = false
    }
  }, [cartoes, falhou, carregar, storage])

  return { cartoes, falhou, tentarDeNovo: () => setEstado(CARREGANDO) }
}
