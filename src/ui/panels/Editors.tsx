import { useEngineStore } from '../../store'

export function HtmlEditor() {
  const { htmlInput, setHtmlInput } = useEngineStore()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <label
        style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          marginBottom: '4px',
        }}
      >
        HTML
      </label>
      <textarea
        value={htmlInput}
        onChange={(e) => setHtmlInput(e.target.value)}
        style={{
          flex: 1,
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          padding: '8px',
          resize: 'none',
          minHeight: '150px',
        }}
        spellCheck={false}
      />
    </div>
  )
}

export function CssEditor() {
  const { cssInput, setCssInput } = useEngineStore()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <label
        style={{
          fontSize: '12px',
          color: 'var(--text-secondary)',
          marginBottom: '4px',
        }}
      >
        CSS
      </label>
      <textarea
        value={cssInput}
        onChange={(e) => setCssInput(e.target.value)}
        style={{
          flex: 1,
          background: 'var(--bg-tertiary)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          padding: '8px',
          resize: 'none',
          minHeight: '150px',
        }}
        spellCheck={false}
      />
    </div>
  )
}
