import raw from './data/examples.json'
import type {
  AuthorFormat,
  DocTypeFormat,
  ExampleDocument,
  ExamplesData,
  FilenameElementId,
  FilenameElementState,
  FolderElementId,
  FolderElementState,
  SerialBasis,
} from './types'

export const examples = raw as ExamplesData

export const FILENAME_ELEMENT_LABELS: Record<FilenameElementId, string> = {
  date: '날짜',
  docType: '문서 유형',
  version: '버전',
  serial: '일련번호',
  projectCode: '프로젝트 식별코드',
  companyCode: '회사 코드',
  author: '작성자 정보',
  subject: '주제(문서명)',
}

export const FOLDER_ELEMENT_LABELS: Record<FolderElementId, string> = {
  docType: '유형',
  year: '연도',
  topic: '주제(분류)',
}

export const DOC_TYPE_FORMAT_OPTIONS: { value: DocTypeFormat; label: string }[] = [
  { value: 'threeCC', label: '3CC' },
  { value: 'fourCC', label: '4CC' },
  { value: 'korean', label: '한글' },
]

export const SERIAL_BASIS_OPTIONS: { value: SerialBasis; label: string }[] = [
  { value: 'byDate', label: '날짜별' },
  { value: 'byType', label: '유형별' },
  { value: 'byAll', label: '전체 문서별' },
]

export const AUTHOR_FORMAT_OPTIONS: { value: AuthorFormat; label: string }[] = [
  { value: 'name', label: '이름' },
  { value: 'initial', label: '이니셜' },
]

export const DEFAULT_FILENAME_ELEMENTS: FilenameElementState[] = [
  { id: 'date', checked: true, format: null },
  { id: 'docType', checked: true, format: 'threeCC' },
  { id: 'subject', checked: true, format: null },
  { id: 'version', checked: true, format: null },
  { id: 'serial', checked: false, format: 'byDate' },
  { id: 'projectCode', checked: false, format: null },
  { id: 'companyCode', checked: false, format: null },
  { id: 'author', checked: false, format: 'initial' },
]

export const DEFAULT_FOLDER_ELEMENTS: FolderElementState[] = [
  { id: 'docType', checked: true },
  { id: 'topic', checked: true },
  { id: 'year', checked: false },
]

export function resolveFilenameValue(
  doc: ExampleDocument,
  el: FilenameElementState,
): string | null {
  switch (el.id) {
    case 'date':
      return doc.date
    case 'docType':
      return examples.documentTypes[doc.docType][(el.format as DocTypeFormat) ?? 'threeCC']
    case 'version':
      return doc.version
    case 'serial':
      return doc.serial[(el.format as SerialBasis) ?? 'byDate']
    case 'projectCode':
      return doc.projectCode
    case 'companyCode':
      return doc.companyCode
    case 'author':
      return (el.format as AuthorFormat) === 'name' ? doc.author.name : doc.author.initial
    case 'subject':
      return doc.subject
  }
}

export function resolveFolderValue(doc: ExampleDocument, id: FolderElementId): string {
  switch (id) {
    case 'docType':
      return examples.documentTypes[doc.docType].korean
    case 'year':
      return doc.date.slice(0, 4)
    case 'topic':
      return doc.topic
  }
}

export function buildFilename(doc: ExampleDocument, elements: FilenameElementState[]): string {
  const parts = elements
    .filter((el) => el.checked)
    .map((el) => resolveFilenameValue(doc, el))
    .filter((v): v is string => Boolean(v))
  return parts.join('_') + doc.extension
}

export function buildFolderPath(doc: ExampleDocument, elements: FolderElementState[]): string[] {
  return elements.filter((el) => el.checked).map((el) => resolveFolderValue(doc, el.id))
}

export interface TreeFile {
  docId: string
  filename: string
}

export interface TreeNode {
  name: string
  children: Map<string, TreeNode>
  files: TreeFile[]
}

function createNode(name: string): TreeNode {
  return { name, children: new Map(), files: [] }
}

export function buildDocumentTree(
  documents: ExampleDocument[],
  filenameElements: FilenameElementState[],
  folderElements: FolderElementState[],
): TreeNode {
  const root = createNode('Root')
  for (const doc of documents) {
    let node = root
    for (const part of buildFolderPath(doc, folderElements)) {
      if (!node.children.has(part)) node.children.set(part, createNode(part))
      node = node.children.get(part)!
    }
    node.files.push({ docId: doc.id, filename: buildFilename(doc, filenameElements) })
  }
  return root
}
