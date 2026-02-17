import { useState } from 'react'
import { type DOMNode } from '../../engine'
import { useEngineStore } from '../../store'

interface TreeNodeProps {
  node: DOMNode
  depth: number
}

function TreeNode({ node, depth }: TreeNodeProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { selectedNodeId, setSelectedNode } = useEngineStore()

  const isSelected = selectedNodeId === node.id
  const hasChildren = node.children.length > 0

  const handleClick = () => {
    setSelectedNode(node.id)
  }

  return (
    <div>
      <div
        onClick={handleClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '4px 8px',
          paddingLeft: `${depth * 16 + 8}px`,
          cursor: 'pointer',
          background: isSelected ? 'var(--accent)' : 'transparent',
          color: isSelected ? '#000000' : 'var(--text-primary)',
          borderRadius: '2px',
          fontSize: '13px',
          fontFamily: 'monospace',
        }}
      >
        {hasChildren && (
          <span
            onClick={(e) => {
              e.stopPropagation()
              setCollapsed(!collapsed)
            }}
            style={{
              marginRight: '4px',
              width: '12px',
              display: 'inline-block',
              color: 'inherit',
            }}
          >
            {collapsed ? '+' : '-'}
          </span>
        )}
        {!hasChildren && <span style={{ width: '16px', display: 'inline-block' }} />}
        {node.type === 'element' ? (
          <span style={{ color: 'inherit' }}>&lt;{node.tagName}&gt;</span>
        ) : (
          <span style={{ color: isSelected ? '#000000' : 'var(--text-secondary)' }}>
            "{node.textContent?.slice(0, 20)}"
          </span>
        )}
      </div>
      {!collapsed &&
        node.children.map((child) => (
          <TreeNode key={child.id} node={child} depth={depth + 1} />
        ))}
    </div>
  )
}

export function DOMTreeView() {
  const { domTree } = useEngineStore()

  if (!domTree) {
    return <div style={{ color: 'var(--text-secondary)' }}>No DOM tree</div>
  }

  return <TreeNode node={domTree} depth={0} />
}
