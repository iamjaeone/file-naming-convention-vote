import type { FilenameElementState, FolderElementState } from './types'

export interface PositionStats {
  positions: number[]
  total: number
}

export interface VoteResults {
  totalVotes: number
  filenameStats: Record<string, PositionStats>
  folderStats: Record<string, PositionStats>
  filenameFormatStats: Record<string, Record<string, number>>
}

export async function submitVote(
  voterId: string,
  filenameElements: FilenameElementState[],
  folderElements: FolderElementState[],
): Promise<void> {
  const res = await fetch('/api/vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterId, filenameElements, folderElements }),
  })
  if (!res.ok) throw new Error('투표 제출에 실패했습니다.')
}

export async function cancelVote(voterId: string): Promise<void> {
  const res = await fetch('/api/vote', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterId }),
  })
  if (!res.ok) throw new Error('투표 취소에 실패했습니다.')
}

export async function fetchResults(): Promise<VoteResults> {
  const res = await fetch('/api/votes')
  if (!res.ok) throw new Error('결과 조회에 실패했습니다.')
  return res.json()
}
