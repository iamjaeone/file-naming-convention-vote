import { useState } from 'react'
import { TreeView } from './components/TreeView'
import { GroupedChecklist } from './components/GroupedChecklist'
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
          <h2 className="mb-2 text-sm font-semibold text-gray-700">
            결과
          </h2>
          <TreeView root={tree} />
        </section>
      </div>
    </div>
  )
}

export default App
