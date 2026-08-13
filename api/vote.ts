import type { VercelRequest, VercelResponse } from '@vercel/node'
import type { Vote } from '../src/types.js'
import { deleteVote, upsertVote } from './_lib/store.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method === 'POST') {
      const { voterId, filenameElements, folderElements } = req.body as Partial<Vote>
      if (!voterId || !filenameElements || !folderElements) {
        res.status(400).json({ error: 'voterId, filenameElements, folderElements가 필요합니다.' })
        return
      }
      const vote: Vote = {
        voterId,
        filenameElements,
        folderElements,
        submittedAt: new Date().toISOString(),
      }
      await upsertVote(vote)
      res.status(200).json({ ok: true })
      return
    }

    if (req.method === 'DELETE') {
      const { voterId } = req.body as { voterId?: string }
      if (!voterId) {
        res.status(400).json({ error: 'voterId가 필요합니다.' })
        return
      }
      await deleteVote(voterId)
      res.status(200).json({ ok: true })
      return
    }

    res.status(405).json({ error: 'Method not allowed' })
  } catch (err) {
    res.status(500).json({
      error: '투표 저장소에 연결할 수 없습니다. Vercel Storage에서 Redis가 연결되어 있는지 확인해주세요.',
      detail: err instanceof Error ? err.message : String(err),
    })
  }
}
