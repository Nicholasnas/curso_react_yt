import { KeyboardSensor, MouseSensor, TouchSensor, closestCenter, pointerWithin, useSensor, useSensors } from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { arrayMove } from "../lib/arrayMove";

export function useSensoresDeArraste(coordinateGetter = sortableKeyboardCoordinates) {
  return useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter }),
  );
}

const PREFIXO = "section-";

export const idDaSecao = (secao) => `${PREFIXO}${secao}`;

const ehSecao = ({ id, data }) => data.current?.secao !== undefined && id === idDaSecao(data.current.secao);
const secaoDe = ({ data }) => data.current?.secao ?? data.current?.sortable?.containerId;
const alcancavelPeloTeclado = (area) => !ehSecao(area) || data(area).vazia;

function data(area) {
  return area.data.current;
}

export function coordenadasEntreSecoes(evento, { context, ...resto }) {
  const { droppableContainers } = context;
  const areas = {
    get: (id) => droppableContainers.get(id),
    getEnabled: () => droppableContainers.getEnabled().filter(alcancavelPeloTeclado),
  };
  return sortableKeyboardCoordinates(evento, { ...resto, context: { ...context, droppableContainers: areas } });
}

export function colisaoEntreSecoes(args) {
  const areas = args.droppableContainers;
  if (args.pointerCoordinates === null) {
    return closestCenter({ ...args, droppableContainers: areas.filter(alcancavelPeloTeclado) });
  }

  const doPonteiro = pointerWithin(args).map(({ id }) => areas.find((area) => area.id === id));
  const alvo = doPonteiro.find((area) => !ehSecao(area)) ?? doPonteiro[0];
  if (alvo === undefined) return [];
  if (!ehSecao(alvo) || data(alvo).vazia) return [{ id: alvo.id }];
  const daSecao = areas.filter((area) => !ehSecao(area) && secaoDe(area) === data(alvo).secao);
  return closestCenter({ ...args, droppableContainers: daSecao });
}

const vizinhos = (ids, id) => {
  const indice = ids.indexOf(id);
  return { antesDe: ids[indice + 1] ?? null, depoisDe: ids[indice - 1] ?? null };
};

const meio = (area) => area.top + area.height / 2;

export function destinoDoArraste({ active, over, activatorEvent }, secoes) {
  if (over === null) return null;
  const secaoCom = (id) => Object.keys(secoes).find((secao) => secoes[secao].includes(id));
  const origem = secaoCom(active.id);
  const destino = Object.keys(secoes).find((secao) => idDaSecao(secao) === over.id) ?? secaoCom(over.id);
  if (origem === undefined || destino === undefined) return null;

  const ids = secoes[destino];
  const alvo = ids.indexOf(over.id);
  if (origem === destino) {
    if (alvo === -1 || active.id === over.id) return null;
    return { secao: destino, ...vizinhos(arrayMove(ids, ids.indexOf(active.id), alvo), active.id) };
  }
  if (alvo === -1) return { secao: destino, antesDe: null, depoisDe: null };

  const peloTeclado = activatorEvent.type === "keydown";
  const depois = !peloTeclado && meio(active.rect.current.translated) > meio(over.rect);
  const indice = alvo + (depois ? 1 : 0);
  return { secao: destino, ...vizinhos([...ids.slice(0, indice), active.id, ...ids.slice(indice)], active.id) };
}
