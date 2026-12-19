import { useState } from "react";
import Button from "./Button";
import Input from "./Input";
import { LIMITES } from "../tasks/model";

export default function TaskEditor({ task, onSave, onCancel }) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (title.trim() === "") {
      setError("Informe o título da tarefa.");
      return;
    }
    onSave(title, description);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") onCancel();
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium text-slate-600">
        Título
        <Input
          type="text"
          autoFocus
          maxLength={LIMITES.titulo}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError("");
          }}
        />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <label className="flex flex-col gap-1 text-sm font-medium text-slate-600">
        Descrição
        <textarea
          rows={4}
          maxLength={LIMITES.descricao}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-md border border-slate-300 bg-white px-4 py-2 font-normal text-slate-700 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-300"
        />
      </label>
      <div className="flex justify-end gap-2">
        <Button type="button" className="px-4" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" className="px-4 bg-slate-600 hover:bg-slate-700">
          Salvar
        </Button>
      </div>
    </form>
  );
}
