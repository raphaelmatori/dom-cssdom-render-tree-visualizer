// Core type definitions for Render Tree Layout Lab

export interface DOMNode {
  id: string
  type: 'element' | 'text'
  tagName?: string
  attributes: Record<string, string>
  children: DOMNode[]
  parentId?: string
  textContent?: string
}

export interface CSSRule {
  selectors: Selector[]
  declarations: Declaration[]
  specificity: Specificity
  sourceOrder: number
}

export type Specificity = [number, number, number]

export interface Selector {
  type: 'type' | 'class' | 'id' | 'universal' | 'descendant'
  value: string
  combinator?: ' ' | '>' | '+' | '~'
}

export interface Declaration {
  property: string
  value: string
  important: boolean
}

export interface ComputedStyle {
  [property: string]: string
}

export interface RenderNode {
  domRef: string
  nodeType: 'element' | 'text'
  tagName?: string
  textContent?: string
  computedStyle: ComputedStyle
  children: RenderNode[]
}

export interface LayoutBox {
  nodeId: string
  nodeType: 'element' | 'text'
  x: number
  y: number
  width: number
  height: number
  margin: BoxEdge
  border: BoxEdge
  padding: BoxEdge
  children: LayoutBox[]
  textContent?: string
}

export interface BoxEdge {
  top: number
  right: number
  bottom: number
  left: number
}

export interface EngineState {
  htmlInput: string
  cssInput: string
  domTree: DOMNode | null
  cssRules: CSSRule[]
  computedStyles: Record<string, ComputedStyle>
  renderTree: RenderNode | null
  layoutBoxes: LayoutBox[]
  selectedNodeId: string | null
  pipelineStage: PipelineStage
  isComputing: boolean
}

export type PipelineStage =
  | 'idle'
  | 'parsing'
  | 'cascade'
  | 'render-tree'
  | 'layout'
  | 'complete'

export interface CascadeMatch {
  rule: CSSRule
  declaration: Declaration
  specificity: Specificity
  sourceOrder: number
}
