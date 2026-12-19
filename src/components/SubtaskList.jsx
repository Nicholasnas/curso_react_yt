import { useState } from "react";
import { TrashIcon } from "lucide-react";
import Button from "./Button";
import Input from "./Input";
import SortableList from "./SortableList";
import { LIMITES } from "../tasks/model";

export default function SubtaskList({ subtasks, onAdd, onToggle, onRemove, onMove }) {
  const [titulo, setTitulo] = useState("");
  const [erro, setErro] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (titulo.trim() === "") {
      setErro("Informe o passo.");
      return;
    }
    onAdd(titulo.trim());
    setTitulo("");
    setErro("");
  }

  return (
    <section className="space-y-3">
      <h3 className="font-semibold text-slate-700">Roteiro</h3>

      <SortableList
        items={subtasks}
        getLabel={(sub) => sub.title}
        onMove={onMove}
        className="space-y-1"
        itemClassName="items-center"
        renderItem={(sub) => (
          <div className="flex flex-1 min-w-0 items-center gap-2 rounded-md bg-slate-100 px-2 py-1">
            <input
              type="checkbox"
              className="h-4 w-4 shrink-0 accent-green-600"
              aria-label={`Passo feito: ${sub.title}`}
              checked={sub.done}
              onChange={() => onToggle(sub.id)}
            />
            <span className={`flex-1 break-words ${sub.done ? "text-slate-400 line-through" : "text-slate-700"}`}>
              {sub.title}
            </span>
            <button
              type="button"
              aria-label={`Excluir passo: ${sub.title}`}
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
          placeholder="Novo passo"
          aria-label="Novo passo"
          maxLength={LIMITES.subtarefa}
          value={titulo}
          onChange={(event) => {
            setTitulo(event.target.value);
            if (erro) setErro("");
          }}
        />
        <Button type="submit" className="shrink-0 px-3 bg-slate-600 hover:bg-slate-700">
          Adicionar passo
        </Button>
      </form>
      {erro && <p className="text-sm text-red-600">{erro}</p>}
    </section>
  );
}
