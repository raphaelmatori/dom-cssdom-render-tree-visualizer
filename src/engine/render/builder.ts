import {
  type DOMNode,
  type ComputedStyle,
  type RenderNode,
} from '../types'

export function buildRenderTree(
  domTree: DOMNode,
  computedStyles: Record<string, ComputedStyle>
): RenderNode | null {
  function convertNode(node: DOMNode): RenderNode | null {
    if (node.type === 'element') {
      const style = computedStyles[node.id]
      const display = style?.display

      if (display === 'none') {
        return null
      }

      const children: RenderNode[] = []
      for (const child of node.children) {
        const converted = convertNode(child)
        if (converted) {
          children.push(converted)
        }
      }

      return {
        domRef: node.id,
        nodeType: 'element',
        tagName: node.tagName,
        computedStyle: style || {},
        children,
      }
    }

    if (node.type === 'text' && node.textContent) {
      return {
        domRef: node.id,
        nodeType: 'text',
        textContent: node.textContent,
        computedStyle: {},
        children: [],
      }
    }

    return null
  }

  return convertNode(domTree)
}
