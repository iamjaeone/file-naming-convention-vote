import type { PositionStats } from '../voteApi'

export function ResultsHeatmap({
  title,
  labels,
  order,
  stats,
}: {
  title: string
  labels: Record<string, string>
  order: string[]
  stats: Record<string, PositionStats>
}) {
  const positionCount = order.length
  const max = Math.max(
    1,
    ...order.flatMap((id) => stats[id]?.positions ?? []),
  )

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full border-collapse text-sm">
        <caption className="caption-top px-3 py-2 text-left text-xs font-semibold text-gray-500">
          {title}
        </caption>
        <thead>
          <tr className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500">
            <th className="whitespace-nowrap px-3 py-2 text-left font-medium">요소</th>
            {Array.from({ length: positionCount }, (_, i) => (
              <th key={i} className="px-3 py-2 text-center font-medium">
                {i + 1}번째
              </th>
            ))}
            <th className="whitespace-nowrap px-3 py-2 text-center font-medium">총합</th>
          </tr>
        </thead>
        <tbody>
          {order.map((id) => {
            const row = stats[id]
            return (
              <tr key={id} className="border-b border-gray-100 last:border-0">
                <td className="whitespace-nowrap px-3 py-2 font-medium text-gray-700">
                  {labels[id]}
                </td>
                {(row?.positions ?? []).map((count, i) => (
                  <td key={i} className="px-3 py-2 text-center text-gray-700">
                    <span
                      className="inline-flex h-6 w-6 items-center justify-center rounded"
                      style={{
                        backgroundColor:
                          count > 0 ? `rgba(79, 70, 229, ${0.12 + 0.68 * (count / max)})` : undefined,
                        color: count / max > 0.55 ? 'white' : undefined,
                      }}
                    >
                      {count || ''}
                    </span>
                  </td>
                ))}
                <td className="px-3 py-2 text-center font-semibold text-gray-900">
                  {row?.total ?? 0}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
