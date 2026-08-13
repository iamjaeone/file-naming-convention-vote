import { useEffect, useState } from 'react'
import { TreeView } from './components/TreeView'
import { GroupedChecklist } from './components/GroupedChecklist'
import { ResultsHeatmap } from './components/ResultsHeatmap'
import { FormatBreakdown } from './components/FormatBreakdown'
import type { ChecklistItem } from './components/SortableChecklist'
import {
  AUTHOR_FORMAT_OPTIONS,
  DEFAULT_FILENAME_ELEMENTS,
  DEFAULT_FOLDER_ELEMENTS,
  DOC_TYPE_FORMAT_OPTIONS,
  FILENAME_ELEMENT_LABELS,
  FOLDER_ELEMENT_LABELS,
  SERIAL_BASIS_OPTIONS,
  buildDocumentTree,
  buildFilename,
  examples,
} from './data'
import type {
  AuthorFormat,
  DocTypeFormat,
  FilenameElementId,
  FilenameElementState,
  FolderElementState,
  SerialBasis,
} from './types'
import { getVoterId } from './voterId'
import { type VoteResults, cancelVote, fetchResults, submitVote } from './voteApi'

const HAS_VOTED_KEY = 'file-naming-vote:has-voted'
const FILENAME_ORDER = DEFAULT_FILENAME_ELEMENTS.map((e) => e.id)
const FOLDER_ORDER = DEFAULT_FOLDER_ELEMENTS.map((e) => e.id)

function reorder<T extends { id: string }>(items: T[], newOrderIds: string[]): T[] {
  return newOrderIds.map((id) => items.find((i) => i.id === id)!)
}

function toggleChecked<T extends { id: string; checked: boolean }>(items: T[], id: string): T[] {
  const target = items.find((i) => i.id === id)!
  const toggled = { ...target, checked: !target.checked }
  if (!toggled.checked) {
    return items.map((i) => (i.id === id ? toggled : i))
  }
  return [...items.filter((i) => i.id !== id), toggled]
}

function App() {
  const [filenameElements, setFilenameElements] = useState(DEFAULT_FILENAME_ELEMENTS)
  const [folderElements, setFolderElements] = useState(DEFAULT_FOLDER_ELEMENTS)
  const [voterId] = useState(getVoterId)
  const [hasVoted, setHasVoted] = useState(() => localStorage.getItem(HAS_VOTED_KEY) === '1')
  const [voting, setVoting] = useState(false)
  const [voteError, setVoteError] = useState<string | null>(null)
  const [results, setResults] = useState<VoteResults | null>(null)

  async function loadResults() {
    try {
      setResults(await fetchResults())
    } catch (err) {
      setVoteError(err instanceof Error ? err.message : String(err))
    }
  }

  useEffect(() => {
    loadResults()
  }, [])

  async function handleVote() {
    setVoting(true)
    setVoteError(null)
    try {
      await submitVote(voterId, filenameElements, folderElements)
      localStorage.setItem(HAS_VOTED_KEY, '1')
      setHasVoted(true)
      await loadResults()
    } catch (err) {
      setVoteError(err instanceof Error ? err.message : String(err))
    } finally {
      setVoting(false)
    }
  }

  async function handleCancelVote() {
    setVoting(true)
    setVoteError(null)
    try {
      await cancelVote(voterId)
      localStorage.removeItem(HAS_VOTED_KEY)
      setHasVoted(false)
      await loadResults()
    } catch (err) {
      setVoteError(err instanceof Error ? err.message : String(err))
    } finally {
      setVoting(false)
    }
  }

  function toggleFilenameElement(id: string) {
    setFilenameElements((prev) => toggleChecked(prev, id))
  }

  function setFilenameFormat(id: FilenameElementId, format: FilenameElementState['format']) {
    setFilenameElements((prev) => prev.map((el) => (el.id === id ? { ...el, format } : el)))
  }

  function reorderFilenameElements(newOrderIds: string[]) {
    setFilenameElements((prev) => reorder(prev, newOrderIds) as FilenameElementState[])
  }

  function toggleFolderElement(id: string) {
    setFolderElements((prev) => toggleChecked(prev, id))
  }

  function reorderFolderElements(newOrderIds: string[]) {
    setFolderElements((prev) => reorder(prev, newOrderIds) as FolderElementState[])
  }

  const filenameItems: ChecklistItem[] = filenameElements.map((el) => {
    let select
    if (el.id === 'docType') {
      select = {
        value: el.format as DocTypeFormat,
        options: DOC_TYPE_FORMAT_OPTIONS,
        onChange: (v: string) => setFilenameFormat('docType', v as DocTypeFormat),
      }
    } else if (el.id === 'serial') {
      select = {
        value: el.format as SerialBasis,
        options: SERIAL_BASIS_OPTIONS,
        onChange: (v: string) => setFilenameFormat('serial', v as SerialBasis),
      }
    } else if (el.id === 'author') {
      select = {
        value: el.format as AuthorFormat,
        options: AUTHOR_FORMAT_OPTIONS,
        onChange: (v: string) => setFilenameFormat('author', v as AuthorFormat),
      }
    }
    return {
      id: el.id,
      label: FILENAME_ELEMENT_LABELS[el.id],
      checked: el.checked,
      fixed: el.id === 'subject',
      select,
    }
  })

  const folderItems: ChecklistItem[] = folderElements.map((el) => ({
    id: el.id,
    label: FOLDER_ELEMENT_LABELS[el.id],
    checked: el.checked,
  }))

  const tree = buildDocumentTree(examples.documents, filenameElements, folderElements)
  const sampleFilename = buildFilename(examples.documents[0], filenameElements)

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <header>
          <h1 className="text-2xl font-semibold text-gray-900">파일 명명규칙 작성 가이드 데모</h1>
        </header>

        <section>
          <h2 className="mb-2 flex flex-wrap items-baseline gap-2 text-sm font-semibold text-gray-700">
            파일명 구성요소
            <span className="truncate font-mono text-xs font-normal text-gray-400">
              예: {sampleFilename}
            </span>
          </h2>
          <GroupedChecklist
            items={filenameItems}
            onToggle={toggleFilenameElement}
            onReorder={reorderFilenameElements}
            itemOrientation="horizontal"
            groupLayout="stack"
          />
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">폴더 계층구조</h2>
          <GroupedChecklist
            items={folderItems}
            onToggle={toggleFolderElement}
            onReorder={reorderFolderElements}
            itemOrientation="vertical"
            groupLayout="side-by-side"
          />
        </section>

        <section>
          <h2 className="mb-2 text-sm font-semibold text-gray-700">결과</h2>
          <TreeView root={tree} />
        </section>

        <section className="flex flex-col gap-2 border-t border-gray-200 pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVote}
              disabled={voting}
              className="rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {hasVoted ? '재투표' : '이 구성으로 투표하기'}
            </button>
            {hasVoted && (
              <button
                type="button"
                onClick={handleCancelVote}
                disabled={voting}
                className="rounded-full border border-gray-300 px-4 py-1.5 text-sm font-medium text-gray-600 hover:border-gray-400 disabled:opacity-50"
              >
                투표 취소
              </button>
            )}
            {hasVoted && <span className="text-xs text-gray-400">투표하셨습니다</span>}
          </div>
          {voteError && <span className="text-xs text-red-500">{voteError}</span>}
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-gray-700">
            투표 결과 {results ? `(총 ${results.totalVotes}명 참여)` : ''}
          </h2>
          {results && (
            <>
              <ResultsHeatmap
                title="파일명 구성요소"
                labels={FILENAME_ELEMENT_LABELS}
                order={FILENAME_ORDER}
                stats={results.filenameStats}
              />
              <ResultsHeatmap
                title="폴더 계층구조"
                labels={FOLDER_ELEMENT_LABELS}
                order={FOLDER_ORDER}
                stats={results.folderStats}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <FormatBreakdown
                  title="문서유형 포맷"
                  options={DOC_TYPE_FORMAT_OPTIONS}
                  counts={results.filenameFormatStats.docType ?? {}}
                />
                <FormatBreakdown
                  title="일련번호 기준"
                  options={SERIAL_BASIS_OPTIONS}
                  counts={results.filenameFormatStats.serial ?? {}}
                />
                <FormatBreakdown
                  title="작성자 정보 포맷"
                  options={AUTHOR_FORMAT_OPTIONS}
                  counts={results.filenameFormatStats.author ?? {}}
                />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}

export default App
