import { useState } from 'react'
import { type RenderNode } from '../../engine'
import { useEngineStore } from '../../store'

interface RenderTreeNodeProps {
  node: RenderNode
  depth: number
}

function RenderTreeNode({ node, depth }: RenderTreeNodeProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { selectedNodeId, setSelectedNode } = useEngineStore()

  const isSelected = selectedNodeId === node.domRef
  const hasChildren = node.children.length > 0

  const displayStyle = node.computedStyle.display || 'block'

  return (
    <div>
      <div
        onClick={() => setSelectedNode(node.domRef)}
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
            style={{ marginRight: '4px', width: '12px', display: 'inline-block', color: 'inherit' }}
          >
            {collapsed ? '+' : '-'}
          </span>
        )}
        {!hasChildren && <span style={{ width: '16px', display: 'inline-block' }} />}
        {node.nodeType === 'element' ? (
          <span style={{ color: 'inherit' }}>
            &lt;{node.tagName}&gt; <span style={{ opacity: 0.5 }}>display:{displayStyle}</span>
          </span>
        ) : (
          <span style={{ color: isSelected ? '#000000' : 'var(--text-secondary)' }}>
            "{node.textContent?.slice(0, 20)}"
          </span>
        )}
      </div>
      {!collapsed &&
        node.children.map((child) => (
          <RenderTreeNode key={child.domRef} node={child} depth={depth + 1} />
        ))}
    </div>
  )
}

export function RenderTreeView() {
  const { renderTree } = useEngineStore()

  if (!renderTree) {
    return <div style={{ color: 'var(--text-secondary)' }}>No render tree</div>
  }

  return <RenderTreeNode node={renderTree} depth={0} />
}
