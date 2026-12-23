import { useState } from "react";
import Button from "./Button";
import Input from "./Input";
import { LIMITES } from "../tasks/model";

export default function TitleEditor({ title: atual, onSave, onCancel }) {
  const [title, setTitle] = useState(atual);
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    if (title.trim() === "") {
      setError("Enter a task title.");
      return;
    }
    onSave(title);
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
