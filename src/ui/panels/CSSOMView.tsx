import { useEngineStore } from '../../store'
import { type CSSRule } from '../../engine'

function specificityString(spec: number[]): string {
  return `[${spec[0]}, ${spec[1]}, ${spec[2]}]`
}

function selectorString(rule: CSSRule): string {
  return rule.selectors.map((s) => s.value).join(' ')
}

export function CSSOMView() {
  const { cssRules } = useEngineStore()

  if (cssRules.length === 0) {
    return <div style={{ color: 'var(--text-secondary)' }}>No CSS rules</div>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {cssRules.map((rule, index) => (
        <div
          key={index}
          style={{
            background: 'var(--bg-tertiary)',
            borderRadius: '4px',
            padding: '8px',
            fontSize: '12px',
          }}
        >
          <div
            style={{
              fontFamily: 'monospace',
              color: 'var(--accent)',
              marginBottom: '4px',
            }}
          >
            {selectorString(rule)}
          </div>
          <div
            style={{
              display: 'flex',
              gap: '8px',
              color: 'var(--text-secondary)',
              marginBottom: '4px',
            }}
          >
            <span>spec: {specificityString(rule.specificity)}</span>
            <span>order: {rule.sourceOrder}</span>
          </div>
          <div style={{ fontFamily: 'monospace', fontSize: '11px' }}>
            {rule.declarations.map((decl, i) => (
              <div key={i}>
                <span style={{ color: '#89b4fa' }}>{decl.property}</span>
                <span style={{ color: 'var(--text-secondary)' }}>: </span>
                <span>{decl.value}</span>
                {decl.important && (
                  <span style={{ color: '#f38ba8', fontWeight: 'bold' }}>
                    !important
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
