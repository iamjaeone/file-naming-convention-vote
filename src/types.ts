export type DocTypeKey = 'EDU' | 'PRE' | 'TEC' | 'GDE' | 'RPT'

export type DocTypeFormat = 'threeCC' | 'fourCC' | 'korean'
export type SerialBasis = 'byDate' | 'byType' | 'byAll'
export type AuthorFormat = 'name' | 'initial'

export interface DocTypeInfo {
  threeCC: string
  fourCC: string
  korean: string
}

export interface ProjectInfo {
  code: string
  name: string
}

export interface AuthorInfo {
  name: string
  initial: string
}

export interface ExampleDocument {
  id: string
  topic: string
  subject: string
  docType: DocTypeKey
  date: string
  version: string
  projectCode: string | null
  companyCode: string
  author: AuthorInfo
  extension: string
  serial: Record<SerialBasis, string>
}

export interface ExamplesData {
  documentTypes: Record<DocTypeKey, DocTypeInfo>
  companyCodes: string[]
  projectCodes: ProjectInfo[]
  authors: AuthorInfo[]
  documents: ExampleDocument[]
}

export type FilenameElementId =
  | 'date'
  | 'docType'
  | 'version'
  | 'serial'
  | 'projectCode'
  | 'companyCode'
  | 'author'
  | 'subject'

export type FolderElementId = 'docType' | 'year' | 'topic'

export interface FilenameElementState {
  id: FilenameElementId
  checked: boolean
  format: DocTypeFormat | SerialBasis | AuthorFormat | null
}

export interface FolderElementState {
  id: FolderElementId
  checked: boolean
}

export interface Vote {
  voterId: string
  filenameElements: FilenameElementState[]
  folderElements: FolderElementState[]
  submittedAt: string
}
