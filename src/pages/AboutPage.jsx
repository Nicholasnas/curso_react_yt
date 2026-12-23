import PageHeader from "../components/PageHeader";

const PASSOS = [
  ["Escreva a tarefa", "Um título curto basta. A descrição é opcional."],
  ["Escolha até 3 para hoje", "Toque no sol da tarefa. O que vence no dia entra sozinho, e o que ficar aberto continua lá amanhã."],
  ["Divida em etapas", "Nos detalhes, liste os passos. O site destaca sempre o próximo."],
  ["Inicie o foco", "São 25 minutos em uma tarefa só. O tempo continua mesmo se você trocar de tela."],
  ["Descanse", "No fim do foco vem uma pausa de 5 minutos, e de 15 a cada 4 focos."],
  ["Conclua", "Marque as etapas e a tarefa ali mesmo, no painel. Terminou antes? Pule para a pausa, e o foco conta."],
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-500 p-6">
      <div className="mx-auto w-full max-w-[500px]">
        <PageHeader>Sobre o site</PageHeader>
        <div className="space-y-4 rounded-xl bg-white/90 p-6 shadow-sm">
          <p className="text-slate-700">
            Este site ajuda você a decidir onde colocar sua atenção agora e a trabalhar em uma coisa por vez, com pausas.
          </p>
          <ol className="space-y-3">
            {PASSOS.map(([titulo, texto], indice) => (
              <li key={titulo} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white"
                >
                  {indice + 1}
                </span>
                <p className="text-sm text-slate-600">
                  <strong className="block text-slate-700">{titulo}</strong>
                  {texto}
                </p>
              </li>
            ))}
          </ol>
          <p className="border-t border-slate-200 pt-4 text-sm text-slate-600">
            Suas tarefas ficam só neste navegador. Na engrenagem, exporte uma cópia para guardá-las ou levá-las a outro
            aparelho.
          </p>
          <p className="text-sm text-slate-600">
            Para usar como aplicativo, abra o menu do navegador e escolha Instalar ou Adicionar à tela de início. Depois
            da primeira visita, ele abre até sem internet.
          </p>
        </div>
      </div>
    </div>
  );
}
