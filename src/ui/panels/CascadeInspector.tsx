import { useEngineStore } from '../../store'
import { getMatchedRulesForNode, type DOMNode } from '../../engine'

export function CascadeInspector() {
  const { domTree, cssRules, selectedNodeId } = useEngineStore()

  if (!domTree || !selectedNodeId) {
    return (
      <div style={{ color: 'var(--text-secondary)' }}>
        Select a node to see cascade
      </div>
    )
  }

  function findNode(node: DOMNode | null, id: string): DOMNode | null {
    if (!node) return null
    if (node.id === id) return node
    for (const child of node.children) {
      const found = findNode(child, id)
      if (found) return found
    }
    return null
  }

  const node = findNode(domTree, selectedNodeId)

  if (!node || node.type !== 'element') {
    return <div style={{ color: 'var(--text-secondary)' }}>No element selected</div>
  }

  const matches = getMatchedRulesForNode(node, cssRules)

  if (matches.length === 0) {
    return (
      <div style={{ color: 'var(--text-secondary)' }}>No matching rules</div>
    )
  }

  const propertyWinners = new Map<string, typeof matches[0]>()

  for (const match of matches) {
    const prop = match.declaration.property
    if (!propertyWinners.has(prop)) {
      propertyWinners.set(prop, match)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
        Matched rules for &lt;{node.tagName}&gt;:
      </div>
      {Array.from(propertyWinners.entries()).map(([property, match]) => (
        <div
          key={property}
          style={{
            background: 'var(--bg-tertiary)',
            borderRadius: '4px',
            padding: '8px',
            fontSize: '12px',
          }}
        >
          <div style={{ fontFamily: 'monospace', marginBottom: '4px' }}>
            <span style={{ color: '#89b4fa' }}>{property}</span>
            <span style={{ color: 'var(--text-secondary)' }}>: </span>
            <span>{match.declaration.value}</span>
          </div>
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-secondary)',
              fontFamily: 'monospace',
            }}
          >
            from: {match.rule.selectors.map((s) => s.value).join(' ')}
          </div>
        </div>
      ))}
    </div>
  )
}
