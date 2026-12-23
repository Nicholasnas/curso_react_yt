const PREFIXO = 'tarefas-'
const CACHE = `${PREFIXO}__VERSAO__`
const ARQUIVOS = __ARQUIVOS__

self.addEventListener('install', (evento) => {
  const pedidos = ARQUIVOS.map((url) => new Request(url, { cache: 'reload' }))
  evento.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(pedidos)))
})

self.addEventListener('activate', (evento) => {
  const limpar = async () => {
    const nomes = await caches.keys()
    await Promise.all(nomes.filter((nome) => nome.startsWith(PREFIXO) && nome !== CACHE).map((nome) => caches.delete(nome)))
    await self.clients.claim()
  }
  evento.waitUntil(limpar())
})

self.addEventListener('message', (evento) => {
  if (evento.data === 'atualizar') self.skipWaiting()
})

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close()
  const abrir = async () => {
    const [janela] = await self.clients.matchAll({ type: 'window' })
    await (janela ? janela.focus() : self.clients.openWindow('/'))
  }
  evento.waitUntil(abrir())
})

self.addEventListener('fetch', (evento) => {
  const { request } = evento
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return
  const responder = async () => {
    const cache = await caches.open(CACHE)
    const salvo = await cache.match(request.mode === 'navigate' ? '/' : request, { ignoreVary: true })
    return salvo ?? fetch(request)
  }
  evento.respondWith(responder())
})
