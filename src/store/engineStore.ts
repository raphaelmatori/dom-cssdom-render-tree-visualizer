import { create } from 'zustand'
import {
  type EngineState,
  parseHTML,
  parseCSS,
  computeStyles,
  buildRenderTree,
  computeLayout,
} from '../engine'

const DEFAULT_HTML = `<div id="container">
  <h1>Hello World</h1>
  <p class="intro">This is a paragraph.</p>
  <div class="box">Box content</div>
</div>`

const DEFAULT_CSS = `#container {
  padding: 20px;
  background: #f0f0f0;
}

h1 {
  color: #333;
  margin-bottom: 10px;
}

.intro {
  font-size: 18px;
  color: #666;
}

.box {
  width: 200px;
  height: 100px;
  background: #3498db;
  color: white;
  padding: 15px;
  margin-top: 20px;
}`

interface EngineStore extends EngineState {
  setHtmlInput: (html: string) => void
  setCssInput: (css: string) => void
  runPipeline: () => void
  setSelectedNode: (nodeId: string | null) => void
}

function runFullPipeline(
  html: string,
  css: string
): Pick<
  EngineState,
  | 'domTree'
  | 'cssRules'
  | 'computedStyles'
  | 'renderTree'
  | 'layoutBoxes'
  | 'pipelineStage'
> {
  const domTree = parseHTML(html)
  const cssRules = parseCSS(css)

  const computedStyles = computeStyles(domTree, cssRules)

  const renderTree = buildRenderTree(domTree, computedStyles)
  const layoutBoxes = renderTree ? computeLayout(renderTree) : []

  return {
    domTree,
    cssRules,
    computedStyles,
    renderTree,
    layoutBoxes,
    pipelineStage: 'complete',
  }
}

export const useEngineStore = create<EngineStore>((set, get) => ({
  htmlInput: DEFAULT_HTML,
  cssInput: DEFAULT_CSS,
  domTree: null,
  cssRules: [],
  computedStyles: {},
  renderTree: null,
  layoutBoxes: [],
  selectedNodeId: null,
  pipelineStage: 'idle',
  isComputing: false,

  setHtmlInput: (html: string) => {
    set({ htmlInput: html })
  },

  setCssInput: (css: string) => {
    set({ cssInput: css })
  },

  runPipeline: () => {
    const { htmlInput, cssInput } = get()

    set({ isComputing: true })

    setTimeout(() => {
      const result = runFullPipeline(htmlInput, cssInput)
      set({
        ...result,
        isComputing: false,
      })
    }, 50)
  },

  setSelectedNode: (nodeId: string | null) => {
    set({ selectedNodeId: nodeId })
  },
}))
