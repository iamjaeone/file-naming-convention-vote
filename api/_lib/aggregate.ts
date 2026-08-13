export interface PositionStats {
  positions: number[]
  total: number
}

export function aggregatePositions<TId extends string>(
  voteEntries: { id: TId; checked: boolean }[][],
  elementIds: readonly TId[],
): Record<TId, PositionStats> {
  const table = {} as Record<TId, PositionStats>
  for (const id of elementIds) {
    table[id] = { positions: Array(elementIds.length).fill(0), total: 0 }
  }

  for (const entries of voteEntries) {
    const checkedInOrder = entries.filter((e) => e.checked)
    checkedInOrder.forEach((entry, idx) => {
      const stats = table[entry.id]
      if (stats && idx < stats.positions.length) {
        stats.positions[idx] += 1
        stats.total += 1
      }
    })
  }

  return table
}

export function aggregateFormats<TId extends string>(
  voteEntries: { id: TId; checked: boolean; format: string | null }[][],
  elementIds: readonly TId[],
): Record<TId, Record<string, number>> {
  const table = {} as Record<TId, Record<string, number>>
  for (const id of elementIds) table[id] = {}

  for (const entries of voteEntries) {
    for (const entry of entries) {
      if (!entry.checked || !entry.format) continue
      const counts = table[entry.id]
      counts[entry.format] = (counts[entry.format] ?? 0) + 1
    }
  }

  return table
}
