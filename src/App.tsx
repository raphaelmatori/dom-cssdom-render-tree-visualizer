import { useEffect, useRef, useState } from 'react'
import { useEngineStore } from './store'
import { ResizablePanel } from './ui/components/ResizablePanel'
import {
  HtmlEditor,
  CssEditor,
  DOMTreeView,
  CSSOMView,
  CascadeInspector,
  RenderTreeView,
  LayoutCanvas,
} from './ui/panels'

function App() {
  const { runPipeline, pipelineStage, isComputing, htmlInput, cssInput } = useEngineStore()
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()
  const isFirstRun = useRef(true)

  const [editorWidth, setEditorWidth] = useState(320)
  const [domWidth, setDomWidth] = useState(250)
  const [cssomWidth, setCssomWidth] = useState(250)
  const [cascadeWidth, setCascadeWidth] = useState(250)
  const [renderWidth, setRenderWidth] = useState(250)

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false
      runPipeline()
      return
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      runPipeline()
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [htmlInput, cssInput])

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: 'var(--bg-primary)',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-secondary)',
        }}
      >
        <h1 style={{ fontSize: '18px', fontWeight: 600 }}>Render Tree Layout Lab</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            Pipeline: <strong>{pipelineStage}</strong>
          </span>
          {isComputing && (
            <span style={{ fontSize: '12px', color: 'var(--accent)' }}>
              Computing...
            </span>
          )}
        </div>
      </header>

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <ResizablePanel
          title="HTML / CSS Input"
          width={editorWidth}
          minWidth={250}
          maxWidth={500}
          onWidthChange={setEditorWidth}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>
            <div style={{ flex: 1, minHeight: 0 }}>
              <HtmlEditor />
            </div>
            <div style={{ flex: 1, minHeight: 0 }}>
              <CssEditor />
            </div>
          </div>
        </ResizablePanel>

        <ResizablePanel
          title="DOM Tree"
          width={domWidth}
          minWidth={150}
          maxWidth={400}
          onWidthChange={setDomWidth}
        >
          <DOMTreeView />
        </ResizablePanel>

        <ResizablePanel
          title="CSSOM"
          width={cssomWidth}
          minWidth={150}
          maxWidth={400}
          onWidthChange={setCssomWidth}
        >
          <CSSOMView />
        </ResizablePanel>

        <ResizablePanel
          title="Cascade"
          width={cascadeWidth}
          minWidth={150}
          maxWidth={400}
          onWidthChange={setCascadeWidth}
        >
          <CascadeInspector />
        </ResizablePanel>

        <ResizablePanel
          title="Render Tree"
          width={renderWidth}
          minWidth={150}
          maxWidth={400}
          onWidthChange={setRenderWidth}
        >
          <RenderTreeView />
        </ResizablePanel>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            borderLeft: '1px solid var(--border)',
            minWidth: 0,
          }}
        >
          <div
            style={{
              padding: '8px 12px',
              background: 'var(--bg-secondary)',
              borderBottom: '1px solid var(--border)',
              fontWeight: 600,
              fontSize: '13px',
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            Layout Canvas
          </div>
          <div style={{ flex: 1, padding: '8px', overflow: 'hidden' }}>
            <LayoutCanvas />
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
