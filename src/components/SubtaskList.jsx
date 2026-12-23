import { useState } from "react";
import { TrashIcon } from "lucide-react";
import Button from "./Button";
import Input from "./Input";
import SortableList from "./SortableList";
import { LIMITES } from "../tasks/model";

export default function SubtaskList({ subtasks, onAdd, onToggle, onRemove, onMove }) {
  const [titulo, setTitulo] = useState("");
  const [erro, setErro] = useState("");
  const feitas = subtasks.filter((sub) => sub.done).length;
  const atual = subtasks.find((sub) => !sub.done);

  function handleSubmit(event) {
    event.preventDefault();
    if (titulo.trim() === "") {
      setErro("Informe a etapa.");
      return;
    }
    onAdd(titulo.trim());
    setTitulo("");
    setErro("");
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-700">Etapas</h3>
        {subtasks.length > 0 && (
          <span className="text-sm text-slate-500">
            {feitas} de {subtasks.length}
          </span>
        )}
      </div>

      {subtasks.length > 0 ? (
        <div
          role="progressbar"
          aria-label="Etapas concluídas"
          aria-valuemin={0}
          aria-valuenow={feitas}
          aria-valuemax={subtasks.length}
          className="h-2 overflow-hidden rounded-full bg-slate-200"
        >
          <div
            className="h-full rounded-full bg-green-600 transition-all"
            style={{ width: `${(feitas / subtasks.length) * 100}%` }}
          />
        </div>
      ) : (
        <p className="text-sm text-slate-500">Divida a tarefa em etapas para acompanhar o progresso.</p>
      )}

      <SortableList
        items={subtasks}
        getLabel={(sub) => sub.title}
        onMove={onMove}
        className="space-y-1"
        itemClassName="items-center"
        renderItem={(sub) => (
          <div
            aria-current={sub === atual ? "step" : undefined}
            className={`flex flex-1 min-w-0 items-center gap-2 rounded-md px-2 py-1.5 ${
              sub === atual ? "bg-rose-50 ring-1 ring-rose-300" : "bg-slate-100"
            }`}
          >
            <input
              type="checkbox"
              className="h-4 w-4 shrink-0 accent-green-600"
              aria-label={`Etapa feita: ${sub.title}`}
              checked={sub.done}
              onChange={() => onToggle(sub.id)}
            />
            <span className={`flex-1 min-w-0 break-words ${sub.done ? "text-slate-400 line-through" : "text-slate-700"}`}>
              {sub.title}
            </span>
            <button
              type="button"
              aria-label={`Excluir etapa: ${sub.title}`}
              className="rounded p-1 text-slate-400 hover:bg-red-100 hover:text-red-600"
              onClick={() => onRemove(sub.id)}
            >
              <TrashIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      />

      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          type="text"
          placeholder="Nova etapa"
          aria-label="Nova etapa"
          maxLength={LIMITES.subtarefa}
          value={titulo}
          onChange={(event) => {
            setTitulo(event.target.value);
            if (erro) setErro("");
          }}
        />
        <Button type="submit" className="shrink-0 px-3 bg-slate-600 hover:bg-slate-700">
          Adicionar etapa
        </Button>
      </form>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </section>
  );
}
