import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical } from 'lucide-react'
import { SECTION_LABELS } from '../data/presets'
import type { SectionConfigItem, SectionKey } from '../types/site'

interface SortableRowProps {
  item: SectionConfigItem
  index: number
  total: number
  onToggle: (id: SectionKey) => void
  onMove: (index: number, delta: -1 | 1) => void
}

function SortableRow({ item, index, total, onToggle, onMove }: SortableRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  const meta = SECTION_LABELS[item.id]

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 transition ${
        isDragging
          ? 'z-10 border-orange-400 bg-orange-50 shadow-md'
          : item.enabled
            ? 'border-slate-200 bg-white'
            : 'border-slate-200/70 bg-slate-50 opacity-70'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="cursor-grab rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 active:cursor-grabbing"
          title="Arrastra para reordenar"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-800 truncate">
            {meta.name}
          </div>
          <div className="text-[11px] text-slate-500 truncate">
            {meta.description}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => onMove(index, -1)}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
          title="Subir sección"
        >
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          disabled={index === total - 1}
          onClick={() => onMove(index, 1)}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
          title="Bajar sección"
        >
          <ArrowDown className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onToggle(item.id)}
          className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold ${
            item.enabled
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
              : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
          }`}
        >
          {item.enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{item.enabled ? 'Visible' : 'Oculta'}</span>
        </button>
      </div>
    </div>
  )
}

interface SectionSorterProps {
  sections: SectionConfigItem[]
  onChange: (next: SectionConfigItem[]) => void
}

export function SectionSorter({ sections, onChange }: SectionSorterProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = sections.findIndex((s) => s.id === active.id)
    const newIndex = sections.findIndex((s) => s.id === over.id)
    if (oldIndex !== -1 && newIndex !== -1) {
      onChange(arrayMove(sections, oldIndex, newIndex))
    }
  }

  function handleToggle(id: SectionKey) {
    onChange(
      sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
    )
  }

  function handleMove(index: number, delta: -1 | 1) {
    const target = index + delta
    if (target < 0 || target >= sections.length) return
    onChange(arrayMove(sections, index, target))
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500">
        Arrastra las secciones o usa las flechas para cambiar el orden en la web generada.
      </p>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sections.map((s) => s.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {sections.map((sec, idx) => (
              <SortableRow
                key={sec.id}
                item={sec}
                index={idx}
                total={sections.length}
                onToggle={handleToggle}
                onMove={handleMove}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  )
}
