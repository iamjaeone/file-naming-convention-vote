import type { VercelRequest, VercelResponse } from '@vercel/node'
import { DEFAULT_FILENAME_ELEMENTS, DEFAULT_FOLDER_ELEMENTS } from '../src/data.js'
import { aggregateFormats, aggregatePositions } from './_lib/aggregate.js'
import { getAllVotes } from './_lib/store.js'

export default async function handler(_req: VercelRequest, res: VercelResponse) {
  try {
    const votes = await getAllVotes()

    const filenameIds = DEFAULT_FILENAME_ELEMENTS.map((e) => e.id)
    const folderIds = DEFAULT_FOLDER_ELEMENTS.map((e) => e.id)

    res.status(200).json({
      totalVotes: votes.length,
      filenameStats: aggregatePositions(
        votes.map((v) => v.filenameElements),
        filenameIds,
      ),
      folderStats: aggregatePositions(
        votes.map((v) => v.folderElements),
        folderIds,
      ),
      filenameFormatStats: aggregateFormats(
        votes.map((v) => v.filenameElements),
        filenameIds,
      ),
    })
  } catch (err) {
    res.status(500).json({
      error: '투표 저장소에 연결할 수 없습니다. Vercel Storage에서 Redis가 연결되어 있는지 확인해주세요.',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
}
