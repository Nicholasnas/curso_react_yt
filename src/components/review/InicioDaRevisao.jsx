import Button from "../Button";
import OpcoesEmLinha from "../OpcoesEmLinha";
import { FOLHA } from "../folha";
import { ASSUNTOS, nomeDoAssunto } from "../../cards/catalogo";
import { nivelAtual } from "../../cards/nivel";
import { situacao } from "../../cards/revisao";
import { filtrar, segundosPorCartao } from "../../cards/sessao";
import { CAMPO, NOMES_DOS_NIVEIS, contarCartoes } from "./rotulos";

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

const temAlternativas = ({ tipo }) => tipo === "alternativas";

function Lista({ rotulo, todos, opcoes, idioma, valor, onChange }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-tinta-fraca">{rotulo}</span>
      <select value={valor ?? TODOS} onChange={(evento) => onChange(evento.target.value || null)} className={CAMPO}>
        <option value={TODOS}>{todos}</option>
        {opcoes.map(({ id, nome }) => (
          <option key={id} value={id} lang={idioma}>
            {nome}
          </option>
        ))}
      </select>
    </label>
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

export default function InicioDaRevisao({ cartoes, revisoes, preferencias, hoje, onMudar, onComecar }) {
  const { assunto, tema, nivel, quantidade, tempo, escondidos, niveis } = preferencias;
  const visiveis = ASSUNTOS.filter(({ id }) => !escondidos.includes(id));
  const temas = [...new Set(cartoes.filter((cartao) => cartao.assunto === assunto).map((cartao) => cartao.tema))];

  const escolhidos = filtrar(cartoes, preferencias);
  const comAlternativas = escolhidos.filter(temAlternativas);
  const soAbertas = escolhidos.length > 0 && comAlternativas.length === 0;
  const formato = soAbertas ? "flashcards" : preferencias.formato;
  const daSessao = formato === "flashcards" ? escolhidos : comAlternativas;
  const abertasFora = escolhidos.length - daSessao.length;
  const paraHoje = daSessao.filter(({ id }) => situacao(revisoes[id], hoje) === "vencido").length;

  function ajudaDoNivel() {
    if (assunto === null) return "Follows your past answers in each topic.";
    const doAssunto = cartoes.filter((cartao) => cartao.assunto === assunto);
    return `Your level in ${nomeDoAssunto(assunto)}: ${NOMES_DOS_NIVEIS[nivelAtual(doAssunto, revisoes, niveis)]}`;
  }

  return (
    <div className={`${FOLHA} space-y-4 p-4 sm:p-5`}>
      <Lista
        rotulo="Topic"
        todos="All topics"
        opcoes={visiveis}
        valor={assunto}
        onChange={(novo) => onMudar({ assunto: novo, tema: null })}
      />
      {assunto !== null && (
        <Lista
          rotulo="Theme"
          todos="All themes"
          opcoes={temas.map((nome) => ({ id: nome, nome }))}
          idioma="pt-BR"
          valor={tema}
          onChange={(novo) => onMudar({ tema: novo })}
        />
      )}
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
        opcoes={FORMATOS.map((opcao) => ({ ...opcao, desligada: soAbertas && opcao.valor !== "flashcards" }))}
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
      </div>

      <Button
        variante="foco"
        className="w-full"
        disabled={daSessao.length === 0}
        onClick={() => onComecar({ cartoes: escolhidos, formato })}
      >
        Start
      </Button>

      {assunto !== null && (
        <Button
          variante="discreto"
          className="w-full text-sm"
          onClick={() => onMudar({ assunto: null, tema: null, escondidos: [...escondidos, assunto] })}
        >
          Hide this topic
        </Button>
      )}
      {escondidos.length > 0 && (
        <details className="text-sm">
          <summary className="flex min-h-10 cursor-pointer items-center rounded-xl px-1 text-tinta-fraca focus-visible:outline focus-visible:outline-2 focus-visible:outline-tinta">
            Hidden topics
          </summary>
          <ul>
            {escondidos.map((id) => (
              <li key={id} className="flex items-center justify-between gap-3 px-1">
                {nomeDoAssunto(id)}
                <Button
                  variante="discreto"
                  aria-label={`Show ${nomeDoAssunto(id)}`}
                  onClick={() => onMudar({ escondidos: escondidos.filter((outro) => outro !== id) })}
                >
                  Show
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
