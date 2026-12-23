const VOLUME_MEDIO = 0.2
const PICO_MAXIMO = 0.94
const AQUECIMENTO = 0.5
const EMENDA = 0.5

function branco(sortear) {
  return () => sortear() * 2 - 1
}

// Filtro de Paul Kellet: soma de filtros simples que derruba 3 dB por oitava
function rosa(sortear) {
  const proximo = branco(sortear)
  let [a, b, c, d, e, f, g] = [0, 0, 0, 0, 0, 0, 0]
  return () => {
    const x = proximo()
    a = 0.99886 * a + x * 0.0555179
    b = 0.99332 * b + x * 0.0750759
    c = 0.969 * c + x * 0.153852
    d = 0.8665 * d + x * 0.3104856
    e = 0.55 * e + x * 0.5329522
    f = -0.7616 * f - x * 0.016898
    const soma = a + b + c + d + e + f + g + x * 0.5362
    g = x * 0.115926
    return soma
  }
}

// Cada valor parte do anterior, o que derruba 6 dB por oitava
function marrom(sortear) {
  const proximo = branco(sortear)
  let valor = 0
  return () => {
    valor = (valor + 0.02 * proximo()) / 1.02
    return valor
  }
}

const FONTES = { rosa, branco, marrom }

export const TIPOS_DE_RUIDO = Object.keys(FONTES)

function nivelar(amostras) {
  let soma = 0
  let pico = 0
  for (const valor of amostras) {
    soma += valor * valor
    pico = Math.max(pico, Math.abs(valor))
  }
  const ganho = Math.min(VOLUME_MEDIO / Math.sqrt(soma / amostras.length), PICO_MAXIMO / pico)
  return amostras.map((valor) => valor * ganho)
}

export function gerarRuido(tipo, { taxa, segundos = 10, sortear = Math.random }) {
  const proximo = FONTES[tipo](sortear)
  for (let i = 0; i < taxa * AQUECIMENTO; i += 1) proximo()

  const tamanho = Math.round(taxa * segundos)
  const emenda = Math.round(taxa * EMENDA)
  const amostras = Float32Array.from({ length: tamanho }, proximo)
  // O trecho que viria depois do fim entra misturado no começo, e a repetição não estala
  for (let i = 0; i < emenda; i += 1) {
    const parte = i / emenda
    amostras[i] = amostras[i] * Math.sqrt(parte) + proximo() * Math.sqrt(1 - parte)
  }
  return nivelar(amostras)
}
