import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, TrashIcon } from "lucide-react";
import Button from "../Button";
import Input from "../Input";
import SortableList from "../SortableList";
import { BOTAO_DE_ICONE, FOLHA } from "../folha";
import { lerLista } from "../../metas/lista";
import { useMetas } from "../../metas/metasContexto";
import { LIMITES_DA_META, etapasDe } from "../../metas/model";
import { useAcoesComDesfazer } from "../../tasks/desfazerContexto";
import CampoDeEtapas from "./CampoDeEtapas";

const ICONE = `${BOTAO_DE_ICONE} disabled:opacity-30 disabled:hover:bg-transparent`;

function CampoDeNome({ rotulo, valor, onSalvar, className = "" }) {
  const [texto, setTexto] = useState(valor);

  function sair() {
    const novo = texto.trim();
    setTexto(novo === "" ? valor : novo);
    if (novo !== "" && novo !== valor) onSalvar(novo);
  }

  return (
    <Input
      type="text"
      aria-label={`${rotulo}: ${valor}`}
      maxLength={LIMITES_DA_META.titulo}
      value={texto}
      className={className}
      onChange={(evento) => setTexto(evento.target.value)}
      onBlur={sair}
      onKeyDown={(evento) => evento.key === "Enter" && evento.currentTarget.blur()}
    />
  );
}

function NovasEtapas({ meta }) {
  const { acrescentar } = useMetas();
  const [texto, setTexto] = useState("");
  const lista = lerLista(texto, etapasDe(meta).length);

  function salvar(evento) {
    evento.preventDefault();
    if (lista.erros.length > 0 || lista.modulos.length === 0) return;
    acrescentar(meta.id, lista.modulos);
    setTexto("");
  }

  return (
    <form onSubmit={salvar} className={`${FOLHA} space-y-3 p-4 sm:p-5`}>
      <CampoDeEtapas rotulo="New steps" valor={texto} lista={lista} onChange={setTexto} />
      <Button type="submit" variante="principal" className="w-full">
        Add steps
      </Button>
    </form>
  );
}

export default function EdicaoDasEtapas({ meta }) {
  const { renomearModulo, moverModulo, removerModulo, renomearEtapa, moverEtapa, removerEtapa, trocarModulos } = useMetas();
  const { oferecerDesfazer } = useAcoesComDesfazer();
  const comDesfazer = (texto, remover) => {
    oferecerDesfazer(texto, () => trocarModulos(meta.id, meta.modulos));
    remover();
  };

  return (
    <>
      {meta.modulos.map((modulo, indice) => (
        <section key={modulo.id} aria-label={modulo.nome || "Steps"} className={`${FOLHA} space-y-2 p-3`}>
          {modulo.nome !== "" && (
            <div className="flex items-center">
              <CampoDeNome
                key={modulo.nome}
                rotulo="Module"
                valor={modulo.nome}
                className="font-semibold"
                onSalvar={(nome) => renomearModulo(meta.id, modulo.id, nome)}
              />
              <button
                type="button"
                aria-label={`Move up: ${modulo.nome}`}
                disabled={indice === 0}
                className={ICONE}
                onClick={() => moverModulo(meta.id, indice, indice - 1)}
              >
                <ArrowUpIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Move down: ${modulo.nome}`}
                disabled={indice === meta.modulos.length - 1}
                className={ICONE}
                onClick={() => moverModulo(meta.id, indice, indice + 1)}
              >
                <ArrowDownIcon className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={`Delete module: ${modulo.nome}`}
                className={ICONE}
                onClick={() => comDesfazer("Module deleted", () => removerModulo(meta.id, modulo.id))}
              >
                <TrashIcon className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
          <SortableList
            items={modulo.etapas}
            getLabel={({ titulo }) => titulo}
            onMove={(from, to) => moverEtapa(meta.id, modulo.id, from, to)}
            className="space-y-1"
            renderItem={(etapa) => (
              <>
                <CampoDeNome
                  key={etapa.titulo}
                  rotulo="Step"
                  valor={etapa.titulo}
                  onSalvar={(titulo) => renomearEtapa(meta.id, etapa.id, titulo)}
                />
                <button
                  type="button"
                  aria-label={`Delete step: ${etapa.titulo}`}
                  className={ICONE}
                  onClick={() => comDesfazer("Step deleted", () => removerEtapa(meta.id, etapa.id))}
                >
                  <TrashIcon className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}
          />
        </section>
      ))}
      <NovasEtapas meta={meta} />
    </>
  );
}
