import { act, fireEvent } from '@testing-library/react'
import { vi } from 'vitest'

const ALTURA = 40

function posicaoNaLista(elemento) {
  const emArraste = document.querySelector('li button[aria-pressed="true"][aria-label^="Drag"]')
  const copia = elemento.closest('[inert]') ?? elemento.querySelector(':scope > [inert]')
  const linha = (copia ? emArraste : elemento)?.closest('li, section')
  return linha ? Array.from(document.querySelectorAll('li, section')).indexOf(linha) : 0
}

export function simularLayoutDeLista() {
  return vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function () {
    const top = posicaoNaLista(this) * ALTURA
    return { x: 0, y: top, top, left: 0, right: 300, bottom: top + ALTURA, width: 300, height: ALTURA, toJSON() {} }
  })
}

export async function teclar(elemento, code) {
  await act(async () => {
    fireEvent.keyDown(elemento, { code, key: code })
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

export async function moverPeloTeclado(alca, passos) {
  alca.focus()
  await teclar(alca, 'Space')
  const seta = passos > 0 ? 'ArrowDown' : 'ArrowUp'
  for (let i = 0; i < Math.abs(passos); i += 1) {
    await teclar(alca, seta)
  }
  await teclar(alca, 'Space')
}
