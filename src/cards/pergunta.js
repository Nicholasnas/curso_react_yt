// Só estas palavras perdem a maiúscula depois dos dois pontos. Fora da lista, pode ser um nome próprio, como Brasília
const COMUNS = new Set(
  `
  a acrescentar algumas alguns alterar antes ao aos apagar aplicar arquivos as atender até autenticação bancos
  bloquear buscar cada chamadas chamar checar colocar com como consultar containers corrigir criar dados dar
  dentro depois desde disco dobrar dois duas durante dá dívida ela elas elasticidade ele eles em enquanto entre
  enviar escalar esconder essa esse esta este existem explicar fazer ferramentas fixar fora funções gerar gravar
  guardar há inserir instalar instâncias isso ler mais mesmo mudar muitas muitos na nas nenhum nenhuma ninguém
  no nos nunca não o os para passar pegar pela pelas pelo pelos percorrer qualquer quando quanto quebrar quem
  receber refatorar reiniciar repetir responder rodar saber se segurar sem sempre senhas separar ser servir sob
  sobre somar só tirar toda todas todo todos transformar trocar um uma usar validar várias às é
  `
    .trim()
    .split(/\s+/),
)

// No verdadeiro ou falso, a frase do cartão vira a pergunta que a pessoa responde
export function perguntaSobre(afirmacao) {
  const [primeira = ''] = afirmacao.match(/^\p{L}+/u) ?? []
  const comum = COMUNS.has(primeira.toLowerCase()) && !/\p{Lu}{2}/u.test(primeira)
  const frase = comum ? primeira.toLowerCase() + afirmacao.slice(primeira.length) : afirmacao
  return `Verdadeiro ou falso: ${frase.replace(/[.!?]*$/, '?')}`
}
