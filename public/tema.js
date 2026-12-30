// Roda antes da primeira pintura, para o app não piscar no tema padrão. A CSP não aceita script dentro do HTML
try {
  const tema = JSON.parse(localStorage.getItem('tema'))
  if (typeof tema === 'string') document.documentElement.dataset.tema = tema
} catch {
  // Sem tema salvo legível, vale o padrão
}
