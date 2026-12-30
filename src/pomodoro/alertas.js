const GRAVE = 523
const AGUDO = 784

const tom = (frequencia, atraso, duracao = 0.2, volume = 0.3) => ({ frequencia, atraso, duracao, volume })
const NOTAS = {
  foco: [tom(GRAVE, 0), tom(AGUDO, 0.22, 0.35)],
  descanso: [tom(AGUDO, 0), tom(GRAVE, 0.22, 0.35)],
  reta: [tom(GRAVE, 0, 0.8, 0.15)],
  fim: [tom(880, 0), tom(880, 0.35), tom(880, 0.7)],
}
const TOLERANCIA_MS = 2_000
// Uma aba escondida pode chegar até 1 minuto atrasada ao mesmo aviso
const GUARDAR_VEZ_MS = 90_000
const VIBRACAO = [200, 100, 200]

export function criarAlertas(janela) {
  let audio = null

  function contextoDeAudio() {
    if (audio || typeof janela.AudioContext !== 'function') return audio
    try {
      audio = new janela.AudioContext()
    } catch {
      audio = null
    }
    return audio
  }

  function acordar(ctx) {
    return ctx.state === 'running' ? null : ctx.resume()
  }

  function soar(tipo) {
    try {
      for (const { frequencia, atraso, duracao, volume } of NOTAS[tipo]) {
        const inicio = audio.currentTime + atraso
        const oscilador = audio.createOscillator()
        const ganho = audio.createGain()
        oscilador.frequency.value = frequencia
        ganho.gain.setValueAtTime(volume, inicio)
        ganho.gain.exponentialRampToValueAtTime(0.001, inicio + duracao)
        oscilador.connect(ganho)
        ganho.connect(audio.destination)
        oscilador.start(inicio)
        oscilador.stop(inicio + duracao)
      }
    } catch {
      return
    }
  }

  // Sem um toque na página, o navegador segura o som. Se ele só for liberado depois, o aviso já perdeu a hora
  function comAudio(tarefa) {
    const ctx = contextoDeAudio()
    if (!ctx) return
    const pedidoEm = Date.now()
    const espera = acordar(ctx)
    if (ctx.state === 'running') tarefa()
    else espera?.then(() => Date.now() - pedidoEm <= TOLERANCIA_MS && tarefa()).catch(() => {})
  }

  // Com o app em duas abas, a primeira que chega ao instante do aviso fica com ele
  function emUmaAba(nome, instante, tarefa) {
    const { locks } = janela.navigator
    if (instante === undefined || locks === undefined) {
      tarefa()
      return
    }
    locks
      .request(`aviso:${nome}:${instante}`, { ifAvailable: true }, (trava) => {
        if (trava === null) return undefined
        tarefa()
        return new Promise((soltar) => setTimeout(soltar, GUARDAR_VEZ_MS))
      })
      .catch(() => {})
  }

  const tocar = (tipo, instante) => comAudio(() => emUmaAba(tipo, instante, () => soar(tipo)))

  function notificar({ titulo, corpo }) {
    const Notificacao = janela.Notification
    if (typeof Notificacao !== 'function' || Notificacao.permission !== 'granted') return
    const opcoes = { body: corpo, tag: 'pomodoro', renotify: true, icon: '/icone-192.png' }

    function comum() {
      try {
        new Notificacao(titulo, opcoes)
      } catch {
        return
      }
    }

    // O Chrome do Android só aceita notificação criada pelo service worker
    const container = janela.navigator?.serviceWorker
    if (!container) {
      comum()
      return
    }
    container
      .getRegistration()
      .then((registro) => (registro?.active ? registro.showNotification(titulo, opcoes) : comum()))
      .catch(comum)
  }

  function vibrar() {
    if (typeof janela.navigator?.vibrate !== 'function') return
    try {
      janela.navigator.vibrate(VIBRACAO)
    } catch {
      return
    }
  }

  return {
    prepararNoGesto() {
      const ctx = contextoDeAudio()
      if (ctx) acordar(ctx)?.catch(() => {})
      const Notificacao = janela.Notification
      if (typeof Notificacao === 'function' && Notificacao.permission === 'default') {
        Promise.resolve(Notificacao.requestPermission()).catch(() => {})
      }
    },
    tocar,
    avisar(mensagem, instante) {
      tocar('fim', instante)
      emUmaAba('notificacao', instante, () => {
        notificar(mensagem)
        vibrar()
      })
    },
  }
}
