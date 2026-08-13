import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Vote } from '../../src/types'

// Local-dev-only fallback: real Vercel deployments have an ephemeral,
// per-invocation filesystem, so this must be swapped for Vercel KV before
// going live (see README).
const DATA_FILE = path.join(process.cwd(), '.data', 'votes.json')

async function readAll(): Promise<Vote[]> {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf-8')) as Vote[]
  } catch {
    return []
  }
}

async function writeAll(votes: Vote[]): Promise<void> {
  await mkdir(path.dirname(DATA_FILE), { recursive: true })
  await writeFile(DATA_FILE, JSON.stringify(votes, null, 2))
}

export async function getAllVotes(): Promise<Vote[]> {
  return readAll()
}

export async function upsertVote(vote: Vote): Promise<void> {
  const votes = await readAll()
  await writeAll([...votes.filter((v) => v.voterId !== vote.voterId), vote])
}

export async function deleteVote(voterId: string): Promise<void> {
  const votes = await readAll()
  await writeAll(votes.filter((v) => v.voterId !== voterId))
}
