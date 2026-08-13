import { Redis } from '@upstash/redis'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Vote } from '../../src/types.js'

const HASH_KEY = 'votes'

// Vercel's "Connect Store" flow (and older KV integrations) injects
// KV_REST_API_URL / KV_REST_API_TOKEN; newer Marketplace Redis integrations
// use UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN. Support both.
const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null

// Local-dev-only fallback for when no Redis is configured: real Vercel
// deployments have an ephemeral, per-invocation filesystem, so this only
// works when running `vercel dev`/`vite dev` locally without KV linked.
const DATA_FILE = path.join(process.cwd(), '.data', 'votes.json')

async function readAllFile(): Promise<Vote[]> {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf-8')) as Vote[]
  } catch {
    return []
  }
}

async function writeAllFile(votes: Vote[]): Promise<void> {
  await mkdir(path.dirname(DATA_FILE), { recursive: true })
  await writeFile(DATA_FILE, JSON.stringify(votes, null, 2))
}

export async function getAllVotes(): Promise<Vote[]> {
  if (!redis) return readAllFile()
  const all = await redis.hgetall<Record<string, Vote>>(HASH_KEY)
  return all ? Object.values(all) : []
}

export async function upsertVote(vote: Vote): Promise<void> {
  if (!redis) {
    const votes = await readAllFile()
    await writeAllFile([...votes.filter((v) => v.voterId !== vote.voterId), vote])
    return
  }
  await redis.hset(HASH_KEY, { [vote.voterId]: vote })
}

export async function deleteVote(voterId: string): Promise<void> {
  if (!redis) {
    const votes = await readAllFile()
    await writeAllFile(votes.filter((v) => v.voterId !== voterId))
    return
  }
  await redis.hdel(HASH_KEY, voterId)
}
