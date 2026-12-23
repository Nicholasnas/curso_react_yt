import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { GripVerticalIcon } from "lucide-react";
import { BOTAO_DE_ICONE } from "./folha";

const paraCss = (t) => (t ? `translate3d(${t.x}px, ${t.y}px, 0)` : undefined);

function SortableItem({ id, label, className, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: paraCss(transform), transition }}
      className={`flex items-center ${isDragging ? "relative z-10 rounded-xl bg-white shadow-lg" : ""} ${className}`}
    >
      {children}
      <button
        type="button"
        ref={setActivatorNodeRef}
        aria-label={`Drag: ${label}`}
        className={`${BOTAO_DE_ICONE} touch-none cursor-grab active:cursor-grabbing`}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon className="h-5 w-5" aria-hidden="true" />
      </button>
    </li>
  );
}

export default function SortableList({ items, getLabel, onMove, renderItem, className = "", itemClassName = "" }) {
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd({ active, over }) {
    if (!over || active.id === over.id) return;
    const from = items.findIndex((item) => item.id === active.id);
    const to = items.findIndex((item) => item.id === over.id);
    onMove(from, to);
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <ul className={className}>
          {items.map((item, index) => (
            <SortableItem key={item.id} id={item.id} label={getLabel(item)} className={itemClassName}>
              {renderItem(item, index)}
            </SortableItem>
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
