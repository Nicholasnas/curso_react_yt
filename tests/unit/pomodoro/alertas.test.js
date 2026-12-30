import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarAlertas } from '@/pomodoro/alertas'

function navegadorFalso({ permissao = 'default', comAudio = true, comNotificacao = true, comVibracao = true } = {}) {
  const osciladores = []
  const contextos = []
  class AudioContextFalso {
    constructor() {
      this.state = 'suspended'
      this.currentTime = 0
      this.destination = {}
      this.resume = vi.fn(async () => {
        this.state = 'running'
      })
      contextos.push(this)
    }
    createOscillator() {
      const o = { frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }
      osciladores.push(o)
      return o
    }
    createGain() {
      return { gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn() }
    }
  }
  const notificacoes = []
  function NotificationFalsa(titulo, opcoes) {
    notificacoes.push({ titulo, ...opcoes })
  }
  NotificationFalsa.permission = permissao
  NotificationFalsa.requestPermission = vi.fn(async () => 'granted')

  const janela = { navigator: {} }
  if (comAudio) janela.AudioContext = AudioContextFalso
  if (comNotificacao) janela.Notification = NotificationFalsa
  if (comVibracao) janela.navigator.vibrate = vi.fn(() => true)
  return { janela, osciladores, contextos, notificacoes, NotificationFalsa }
}

const MENSAGEM = { titulo: 'Focus complete!', corpo: 'Time for a short break: 5 minutes.' }

const ESPERADA = {
  titulo: 'Focus complete!',
  body: 'Time for a short break: 5 minutes.',
  tag: 'pomodoro',
  renotify: true,
  icon: '/icone-192.png',
}

function comServiceWorker(n, registro) {
  n.janela.navigator.serviceWorker = { getRegistration: vi.fn(async () => registro) }
  return n
}

describe('criarAlertas', () => {
  describe('prepararNoGesto (chamado no clique em Iniciar)', () => {
    it('pede permissão de notificação só quando ainda não foi decidida', () => {
      const pendente = navegadorFalso({ permissao: 'default' })
      criarAlertas(pendente.janela).prepararNoGesto()
      expect(pendente.NotificationFalsa.requestPermission).toHaveBeenCalledTimes(1)

      for (const permissao of ['granted', 'denied']) {
        const decidido = navegadorFalso({ permissao })
        criarAlertas(decidido.janela).prepararNoGesto()
        expect(decidido.NotificationFalsa.requestPermission).not.toHaveBeenCalled()
      }
    })

    it('libera o áudio uma vez só, mesmo clicando várias vezes', () => {
      const n = navegadorFalso()
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      alertas.prepararNoGesto()
      expect(n.contextos).toHaveLength(1)
      expect(n.contextos[0].resume).toHaveBeenCalled()
    })
  })

  describe('avisar', () => {
    it('com permissão concedida, mostra a notificação do sistema com o texto do aviso', () => {
      const n = navegadorFalso({ permissao: 'granted' })
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.notificacoes).toEqual([ESPERADA])
    })

    it('com o app instalado, quem mostra a notificação é o service worker, uma vez só', async () => {
      const showNotification = vi.fn(async () => {})
      const n = comServiceWorker(navegadorFalso({ permissao: 'granted' }), { active: {}, showNotification })
      criarAlertas(n.janela).avisar(MENSAGEM)
      const { titulo, ...opcoes } = ESPERADA
      await vi.waitFor(() => expect(showNotification).toHaveBeenCalledWith(titulo, opcoes))
      expect(showNotification).toHaveBeenCalledTimes(1)
      expect(n.notificacoes).toEqual([])
    })

    it.each([
      ['ainda não existe', undefined],
      ['ainda não está ativo', { active: null, showNotification: vi.fn() }],
      ['falha', { active: {}, showNotification: vi.fn(async () => Promise.reject(new Error('falhou'))) }],
    ])('se o service worker %s, usa a notificação comum', async (_, registro) => {
      const n = comServiceWorker(navegadorFalso({ permissao: 'granted' }), registro)
      criarAlertas(n.janela).avisar(MENSAGEM)
      await vi.waitFor(() => expect(n.notificacoes).toEqual([ESPERADA]))
    })

    it('sem permissão, nem procura o service worker', () => {
      const n = comServiceWorker(navegadorFalso({ permissao: 'denied' }), undefined)
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.janela.navigator.serviceWorker.getRegistration).not.toHaveBeenCalled()
    })

    it('com permissão negada ou pendente, não cria notificação', () => {
      for (const permissao of ['denied', 'default']) {
        const n = navegadorFalso({ permissao })
        criarAlertas(n.janela).avisar(MENSAGEM)
        expect(n.notificacoes).toEqual([])
      }
    })

    it('toca três bipes', () => {
      const n = navegadorFalso()
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      alertas.avisar(MENSAGEM)
      expect(n.osciladores).toHaveLength(3)
      for (const o of n.osciladores) {
        expect(o.start).toHaveBeenCalledTimes(1)
        expect(o.stop).toHaveBeenCalledTimes(1)
      }
    })

    it('vibra curto, pausa, curto', () => {
      const n = navegadorFalso()
      criarAlertas(n.janela).avisar(MENSAGEM)
      expect(n.janela.navigator.vibrate).toHaveBeenCalledWith([200, 100, 200])
    })

    it('se o navegador recusa a notificação (Chrome do Android), ainda toca e vibra sem quebrar', () => {
      const n = navegadorFalso({ permissao: 'granted' })
      const Recusa = function () {
        throw new TypeError('Illegal constructor')
      }
      Recusa.permission = 'granted'
      n.janela.Notification = Recusa
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      expect(() => alertas.avisar(MENSAGEM)).not.toThrow()
      expect(n.osciladores).toHaveLength(3)
      expect(n.janela.navigator.vibrate).toHaveBeenCalled()
    })

    it('navegador sem áudio, notificação nem vibração não quebra o app', () => {
      const n = navegadorFalso({ comAudio: false, comNotificacao: false, comVibracao: false })
      const alertas = criarAlertas(n.janela)
      expect(() => alertas.prepararNoGesto()).not.toThrow()
      expect(() => alertas.avisar(MENSAGEM)).not.toThrow()
    })
  })

  describe('tocar', () => {
    const frequencias = ({ osciladores }) => osciladores.map((o) => o.frequency.value)

    function pronto(n = navegadorFalso()) {
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      return { ...n, alertas }
    }

    it('o início do foco sobe, e o do descanso desce', () => {
      const foco = pronto()
      foco.alertas.tocar('foco')
      const [grave, agudo] = frequencias(foco)
      expect(frequencias(foco)).toHaveLength(2)
      expect(agudo).toBeGreaterThan(grave)
      const descanso = pronto()
      descanso.alertas.tocar('descanso')
      expect(frequencias(descanso)).toEqual([agudo, grave])
    })

    it('a reta final é um tom só', () => {
      const n = pronto()
      n.alertas.tocar('reta')
      expect(n.osciladores).toHaveLength(1)
    })

    it('sem áudio liberado, o aviso é deixado de lado e não toca atrasado', async () => {
      vi.useFakeTimers()
      const n = navegadorFalso()
      const alertas = criarAlertas(n.janela)
      alertas.prepararNoGesto()
      const [contexto] = n.contextos
      contexto.state = 'suspended'
      let liberar
      contexto.resume = vi.fn(() => new Promise((ok) => (liberar = ok)))
      alertas.tocar('reta', 1)
      await vi.advanceTimersByTimeAsync(10_000)
      liberar()
      await vi.advanceTimersByTimeAsync(0)
      expect(n.osciladores).toHaveLength(0)
      vi.useRealTimers()
    })
  })

  describe('duas abas', () => {
    function travasDoNavegador() {
      const presas = new Set()
      return {
        async request(nome, { ifAvailable }, tarefa) {
          expect(ifAvailable).toBe(true)
          if (presas.has(nome)) return tarefa(null)
          presas.add(nome)
          await tarefa({ name: nome })
          presas.delete(nome)
        },
      }
    }

    function abas(quantas) {
      const locks = travasDoNavegador()
      return Array.from({ length: quantas }, () => {
        const n = navegadorFalso({ permissao: 'granted' })
        n.janela.navigator.locks = locks
        return { ...n, alertas: criarAlertas(n.janela) }
      })
    }

    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('o fim da sessão toca e notifica em uma aba só, mesmo com a outra atrasada', async () => {
      const [a, b] = abas(2)
      a.alertas.prepararNoGesto()
      b.alertas.prepararNoGesto()
      a.alertas.avisar(MENSAGEM, 1_000)
      await vi.advanceTimersByTimeAsync(60_000)
      b.alertas.avisar(MENSAGEM, 1_000)
      await vi.advanceTimersByTimeAsync(0)
      expect([a, b].map((aba) => aba.osciladores.length)).toEqual([3, 0])
      expect([a, b].map((aba) => aba.notificacoes.length)).toEqual([1, 0])
    })

    it('a aba sem áudio liberado não fica com a vez de tocar', async () => {
      const [muda, comAudio] = abas(2)
      muda.alertas.prepararNoGesto()
      muda.contextos[0].state = 'suspended'
      muda.contextos[0].resume = () => new Promise(() => {})
      comAudio.alertas.prepararNoGesto()
      muda.alertas.tocar('reta', 1_000)
      comAudio.alertas.tocar('reta', 1_000)
      await vi.advanceTimersByTimeAsync(0)
      expect(comAudio.osciladores).toHaveLength(1)
    })

    it('a sessão seguinte volta a avisar', async () => {
      const [a] = abas(1)
      a.alertas.prepararNoGesto()
      a.alertas.tocar('reta', 1_000)
      a.alertas.tocar('reta', 2_000)
      await vi.advanceTimersByTimeAsync(0)
      expect(a.osciladores).toHaveLength(2)
    })
  })
})
