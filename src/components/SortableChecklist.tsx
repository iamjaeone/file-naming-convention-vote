import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

export type ChecklistOrientation = 'horizontal' | 'vertical'

export interface SelectConfig {
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

export interface ChecklistItem {
  id: string
  label: string
  checked: boolean
  /** Always checked, no checkbox shown — order can still be dragged. */
  fixed?: boolean
  select?: SelectConfig
}

function SortableChip({
  item,
  onToggle,
  orientation,
}: {
  item: ChecklistItem
  onToggle: (id: string) => void
  orientation: ChecklistOrientation
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  const shape =
    orientation === 'horizontal'
      ? 'inline-flex shrink-0 rounded-full pl-1 pr-3 py-1.5'
      : 'flex w-full rounded-lg px-2 py-2'

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${shape} items-center gap-2 border border-gray-200 bg-white shadow-sm`}
    >
      <button
        type="button"
        className="cursor-grab touch-none px-1 text-gray-400 hover:text-gray-600 active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label="순서 변경"
      >
        ⠿
      </button>

      {!item.fixed && (
        <input
          type="checkbox"
          checked={item.checked}
          onChange={() => onToggle(item.id)}
          className="h-4 w-4 accent-indigo-600"
        />
      )}

      <span
        className={`whitespace-nowrap text-sm font-medium ${
          item.checked ? 'text-gray-800' : 'text-gray-400'
        }`}
      >
        {item.label}
      </span>

      {item.select && (
        <select
          value={item.select.value}
          onChange={(e) => item.select?.onChange(e.target.value)}
          disabled={!item.checked}
          className="rounded border border-gray-300 px-1.5 py-0.5 text-sm disabled:opacity-40"
        >
          {item.select.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}

export function SortableChecklist({
  items,
  onToggle,
  onReorder,
  orientation = 'horizontal',
}: {
  items: ChecklistItem[]
  onToggle: (id: string) => void
  onReorder: (newOrderIds: string[]) => void
  orientation?: ChecklistOrientation
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex((i) => i.id === active.id)
    const newIndex = items.findIndex((i) => i.id === over.id)
    onReorder(arrayMove(items, oldIndex, newIndex).map((i) => i.id))
  }

  const containerClass =
    orientation === 'horizontal'
      ? 'flex flex-nowrap gap-2 overflow-x-auto pb-1'
      : 'flex flex-col gap-2'

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={orientation === 'horizontal' ? horizontalListSortingStrategy : verticalListSortingStrategy}
      >
        <div className={containerClass}>
          {items.map((item) => (
            <SortableChip key={item.id} item={item} onToggle={onToggle} orientation={orientation} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
