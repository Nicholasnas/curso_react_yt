import Button from "../Button";
import OpcoesEmLinha from "../OpcoesEmLinha";
import { FOLHA } from "../folha";
import apresentacao from "../../cards/apresentacao.json";
import { nomeDoAssunto } from "../../cards/catalogo";
import { nivelAtual } from "../../cards/nivel";
import { situacao } from "../../cards/revisao";
import { filtrar, segundosPorCartao, serveEm } from "../../cards/sessao";
import Progresso from "./Progresso";
import TextoComCodigo from "./TextoComCodigo";
import { NOMES_DOS_NIVEIS, contarCartoes } from "./rotulos";

const TODOS = "";
const NIVEIS = [
  { valor: TODOS, rotulo: "For you" },
  ...Object.entries(NOMES_DOS_NIVEIS).map(([valor, rotulo]) => ({ valor, rotulo })),
];
const FORMATOS = [
  { valor: "flashcards", rotulo: "Flashcards" },
  { valor: "alternativas", rotulo: "Multiple choice" },
  { valor: "verdadeiro-falso", rotulo: "True or false" },
];
const QUANTIDADES = [
  ...[10, 20, 30].map((valor) => ({ valor, rotulo: valor, descricao: `${valor} cards` })),
  { valor: 0, rotulo: "All", descricao: "All cards" },
];
const TEMPO = [
  { valor: "off", rotulo: "Off" },
  { valor: "on", rotulo: "On" },
];

function Temas({ cartoes, valor, onChange }) {
  const nomes = [...new Set(cartoes.map(({ tema }) => tema))];
  const temas = [
    { valor: null, nome: "All themes", total: cartoes.length },
    ...nomes.map((nome) => ({
      valor: nome,
      nome,
      total: cartoes.filter(({ tema }) => tema === nome).length,
      idioma: "pt-BR",
    })),
  ];
  return (
    <fieldset className="min-w-0 text-sm">
      <legend className="mb-1 font-medium text-tinta-fraca">Theme</legend>
      <div className="flex flex-wrap gap-2">
        {temas.map(({ valor: tema, nome, total, idioma }) => (
          <label key={nome} className="relative max-w-full cursor-pointer">
            <input
              type="radio"
              name="tema"
              aria-label={nome}
              lang={idioma}
              checked={valor === tema}
              onChange={() => onChange(tema)}
              className="peer sr-only"
            />
            <span className="flex min-h-10 items-center gap-2 rounded-xl bg-fundo px-3 font-medium transition-colors hover:bg-apagado peer-checked:bg-destaque peer-checked:text-sobre peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-tinta">
              <span lang={idioma}>{nome}</span>
              <span className="tabular-nums opacity-80">{total}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Explicacao({ texto }) {
  if (!texto) return null;
  return (
    <p lang="pt-BR" className="text-tinta">
      <TextoComCodigo texto={texto} />
    </p>
  );
}

function Opcoes({ titulo, ajuda, ...props }) {
  return (
    <fieldset className="min-w-0 text-sm">
      <legend className="mb-1 font-medium text-tinta-fraca">{titulo}</legend>
      <OpcoesEmLinha {...props} />
      {ajuda && <p className="mt-1 text-tinta-fraca">{ajuda}</p>}
    </fieldset>
  );
}

export default function InicioDaRevisao({
  cartoes,
  revisoes,
  bases,
  assunto,
  tema,
  preferencias,
  hoje,
  onMudar,
  onMudarTema,
  onEsconder,
  onComecar,
}) {
  const { nivel, quantidade, tempo, niveis } = preferencias;
  const doAssunto = cartoes.filter((cartao) => cartao.assunto === assunto);

  const escolhidos = filtrar(cartoes, { ...preferencias, assunto, tema });
  const semUso = (valor) => escolhidos.length > 0 && !escolhidos.some((cartao) => serveEm(valor, cartao));
  const formato = semUso(preferencias.formato) ? "flashcards" : preferencias.formato;
  const daSessao = escolhidos.filter((cartao) => serveEm(formato, cartao));
  const deFora = escolhidos.filter((cartao) => !serveEm(formato, cartao));
  const abertasFora = deFora.filter(({ tipo }) => tipo === "aberta").length;
  const semAfirmacoes = deFora.length - abertasFora;
  const paraHoje = daSessao.filter(({ id }) => situacao(revisoes[id], hoje) === "vencido").length;

  function ajudaDoNivel() {
    if (assunto === null) return "Follows your past answers in each topic.";
    return `Your level in ${nomeDoAssunto(assunto)}: ${NOMES_DOS_NIVEIS[nivelAtual(doAssunto, revisoes, niveis)]}`;
  }

  return (
    <div className={`${FOLHA} space-y-4 p-4 sm:p-5`}>
      {assunto !== null && (
        <>
          <Explicacao texto={apresentacao[assunto]?.texto} />
          <Temas cartoes={doAssunto} valor={tema} onChange={onMudarTema} />
          <div aria-live="polite" className="empty:hidden">
            {tema !== null && <Explicacao texto={apresentacao[assunto]?.temas[tema]} />}
            {bases}
          </div>
        </>
      )}
      <Progresso
        cartoes={assunto === null ? cartoes.filter((cartao) => !preferencias.escondidos.includes(cartao.assunto)) : doAssunto}
        revisoes={revisoes}
        porAssunto={assunto === null}
        hoje={hoje}
        onEscolherTema={onMudarTema}
      />
      <Opcoes
        titulo="Level"
        ajuda={nivel === null && ajudaDoNivel()}
        nome="nivel"
        disposicao="grid grid-cols-2 sm:grid-cols-4"
        opcoes={NIVEIS}
        valor={nivel ?? TODOS}
        onChange={(novo) => onMudar({ nivel: novo || null })}
      />
      <Opcoes
        titulo="Format"
        nome="formato"
        disposicao="grid grid-cols-3"
        opcoes={FORMATOS.map((opcao) => ({ ...opcao, desligada: semUso(opcao.valor) }))}
        valor={formato}
        onChange={(novo) => onMudar({ formato: novo })}
      />
      <Opcoes
        titulo="Cards"
        nome="quantidade"
        opcoes={QUANTIDADES}
        valor={quantidade}
        onChange={(novo) => onMudar({ quantidade: novo })}
      />
      <Opcoes
        titulo="Time limit"
        ajuda={tempo && `${segundosPorCartao(formato)} seconds per card`}
        nome="tempo"
        opcoes={TEMPO}
        valor={tempo ? "on" : "off"}
        onChange={(novo) => onMudar({ tempo: novo === "on" })}
      />

      <div aria-live="polite" className="text-sm text-tinta-fraca">
        <p>
          {daSessao.length === 0
            ? "No cards here yet"
            : `${contarCartoes(daSessao.length)}${paraHoje > 0 ? `, ${paraHoje} to review today` : ""}`}
        </p>
        {abertasFora > 0 && (
          <p>
            {abertasFora === 1
              ? "1 open question only works as a flashcard."
              : `${abertasFora} open questions only work as flashcards.`}
          </p>
        )}
        {semAfirmacoes > 0 && (
          <p>
            {contarCartoes(semAfirmacoes)} {semAfirmacoes === 1 ? "has" : "have"} no true or false version.
          </p>
        )}
      </div>

      <Button
        variante="foco"
        className="w-full"
        disabled={daSessao.length === 0}
        onClick={() => onComecar({ cartoes: escolhidos, formato })}
      >
        Start
      </Button>

      {assunto !== null && onEsconder && (
        <Button variante="discreto" className="w-full text-sm" onClick={onEsconder}>
          Hide this topic
        </Button>
      )}
    </div>
  );
}
