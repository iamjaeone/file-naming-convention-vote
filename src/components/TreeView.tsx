import type { TreeNode } from '../data'

type Entry =
  | { type: 'folder'; node: TreeNode }
  | { type: 'file'; docId: string; name: string }

function TreeBranch({ node, prefix }: { node: TreeNode; prefix: string }) {
  const entries: Entry[] = [
    ...[...node.children.values()].map((child): Entry => ({ type: 'folder', node: child })),
    ...node.files.map((f): Entry => ({ type: 'file', docId: f.docId, name: f.filename })),
  ]

  return (
    <>
      {entries.map((entry, idx) => {
        const isLast = idx === entries.length - 1
        const connector = isLast ? '└── ' : '├── '
        const childPrefix = prefix + (isLast ? '    ' : '│   ')

        if (entry.type === 'folder') {
          return (
            <div key={entry.node.name}>
              <div className="whitespace-pre">
                <span className="text-sky-300">{prefix}</span>
                <span className="text-sky-300">
                  {connector}
                  {entry.node.name}/
                </span>
              </div>
              <TreeBranch node={entry.node} prefix={childPrefix} />
            </div>
          )
        }

        return (
          <div key={entry.docId} className="whitespace-pre break-all">
            <span className="text-sky-300">{prefix}</span>
            <span className="text-emerald-300">
              {connector}
              {entry.name}
            </span>
          </div>
        )
      })}
    </>
  )
}

export function TreeView({ root }: { root: TreeNode }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 bg-gray-900 p-4 font-mono text-sm text-gray-100">
      <div className="whitespace-pre text-gray-400">Root/</div>
      <TreeBranch node={root} prefix="" />
    </div>
  )
}
