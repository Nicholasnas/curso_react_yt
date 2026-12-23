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
      setError("Enter a task title.");
      return;
    }
    onSave(title, description);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") onCancel();
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-sm font-medium text-tinta-fraca">
        Title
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
      {error && <p className="text-sm text-tomate-escuro">{error}</p>}
      <label className="flex flex-col gap-1 text-sm font-medium text-tinta-fraca">
        Description
        <textarea
          rows={4}
          maxLength={LIMITES.descricao}
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="w-full rounded-xl border border-borda bg-white px-3 py-2 text-base font-normal text-tinta outline-none focus:border-tinta focus:ring-2 focus:ring-apagado"
        />
      </label>
      <div className="flex justify-end gap-2">
        <Button onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variante="principal">
          Save
        </Button>
      </div>
    </form>
  );
}
