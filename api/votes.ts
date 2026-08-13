import type { VercelRequest, VercelResponse } from '@vercel/node'
import { DEFAULT_FILENAME_ELEMENTS, DEFAULT_FOLDER_ELEMENTS } from '../src/data.js'
import { aggregatePositions } from './_lib/aggregate.js'
import { getAllVotes } from './_lib/store.js'

export default async function handler(_req: VercelRequest, res: VercelResponse) {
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
  })
}
