import { useEffect, useState } from 'react'
import { carregarCartoes } from './storage'

const CARREGANDO = { cartoes: null, falhou: false }

// Os prontos vêm primeiro e nunca são trocados por um cartão da pessoa com o mesmo id
function comOsDaPessoa(prontos, storage) {
  const ids = new Set(prontos.map(({ id }) => id))
  return [...prontos, ...carregarCartoes(storage).filter(({ id }) => !ids.has(id))]
}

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
