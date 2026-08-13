import {
  type ChecklistItem,
  type ChecklistOrientation,
  SortableChecklist,
} from './SortableChecklist'

function reorderGroup(
  all: ChecklistItem[],
  checked: boolean,
  newOrderIds: string[],
): string[] {
  const queue = [...newOrderIds]
  return all.map((item) => (item.checked === checked ? queue.shift()! : item.id))
}

function StaticCheckbox({
  item,
  onToggle,
}: {
  item: ChecklistItem
  onToggle: (id: string) => void
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gray-200 bg-white py-1.5 pl-3 pr-3 text-sm text-gray-500 shadow-sm hover:border-indigo-300">
      <input
        type="checkbox"
        checked={item.checked}
        onChange={() => onToggle(item.id)}
        className="h-4 w-4 accent-indigo-600"
      />
      {item.label}
    </label>
  )
}

function StaticChecklist({
  items,
  onToggle,
}: {
  items: ChecklistItem[]
  onToggle: (id: string) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item) => (
        <StaticCheckbox key={item.id} item={item} onToggle={onToggle} />
      ))}
    </div>
  )
}

function Group({
  title,
  items,
  onToggle,
  onReorder,
  itemOrientation,
  sortable,
}: {
  title: string
  items: ChecklistItem[]
  onToggle: (id: string) => void
  onReorder: (newOrderIds: string[]) => void
  itemOrientation: ChecklistOrientation
  sortable: boolean
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-gray-400">
        {title} ({items.length})
      </span>
      {items.length === 0 ? (
        <span className="text-xs text-gray-300">없음</span>
      ) : sortable ? (
        <SortableChecklist
          items={items}
          onToggle={onToggle}
          onReorder={onReorder}
          orientation={itemOrientation}
        />
      ) : (
        <StaticChecklist items={items} onToggle={onToggle} />
      )}
    </div>
  )
}

export function GroupedChecklist({
  items,
  onToggle,
  onReorder,
  itemOrientation,
  groupLayout,
}: {
  items: ChecklistItem[]
  onToggle: (id: string) => void
  onReorder: (newOrderIds: string[]) => void
  itemOrientation: ChecklistOrientation
  groupLayout: 'stack' | 'side-by-side'
}) {
  const checkedItems = items.filter((i) => i.checked)
  const uncheckedItems = items.filter((i) => !i.checked)

  const wrapperClass = groupLayout === 'stack' ? 'flex flex-col gap-3' : 'grid grid-cols-2 gap-4'

  return (
    <div className={wrapperClass}>
      <Group
        title="사용 중"
        items={checkedItems}
        onToggle={onToggle}
        onReorder={(newOrderIds) => onReorder(reorderGroup(items, true, newOrderIds))}
        itemOrientation={itemOrientation}
        sortable
      />
      <Group
        title="사용 안 함"
        items={uncheckedItems}
        onToggle={onToggle}
        onReorder={() => {}}
        itemOrientation={itemOrientation}
        sortable={false}
      />
    </div>
  )
}
