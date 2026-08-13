export function FormatBreakdown({
  title,
  options,
  counts,
}: {
  title: string
  options: { value: string; label: string }[]
  counts: Record<string, number>
}) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0)

  return (
    <div className="rounded-lg border border-gray-200 p-3">
      <div className="mb-2 text-xs font-semibold text-gray-500">{title}</div>
      <div className="flex flex-col gap-1.5">
        {options.map((opt) => {
          const count = counts[opt.value] ?? 0
          const pct = total > 0 ? (count / total) * 100 : 0
          return (
            <div key={opt.value} className="flex items-center gap-2 text-sm">
              <span className="w-16 shrink-0 text-gray-600">{opt.label}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
              </div>
              <span className="w-6 shrink-0 text-right text-gray-500">{count}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
