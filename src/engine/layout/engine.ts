import { type RenderNode, type LayoutBox, type BoxEdge } from '../types'

const DEFAULT_CONTAINER_WIDTH = 800

function parseLength(value: string, parentSize: number): number {
  if (value === 'auto' || value === '') return 0

  if (value.endsWith('px')) {
    return parseFloat(value) || 0
  }

  if (value.endsWith('%')) {
    return (parseFloat(value) / 100) * parentSize
  }

  if (value.endsWith('em')) {
    return (parseFloat(value) || 0) * 16
  }

  if (value.endsWith('rem')) {
    return (parseFloat(value) || 0) * 16
  }

  return 0
}

interface LayoutContext {
  x: number
  y: number
  width: number
}

function layoutNode(
  node: RenderNode,
  context: LayoutContext
): LayoutBox {
  const style = node.computedStyle
  const display = style.display || 'block'

  const margin = {
    top: parseLength(style['margin-top'] || '0', context.width),
    right: parseLength(style['margin-right'] || '0', context.width),
    bottom: parseLength(style['margin-bottom'] || '0', context.width),
    left: parseLength(style['margin-left'] || '0', context.width),
  }

  const border = {
    top: parseLength(style['border-top-width'] || '0', context.width),
    right: parseLength(style['border-right-width'] || '0', context.width),
    bottom: parseLength(style['border-bottom-width'] || '0', context.width),
    left: parseLength(style['border-left-width'] || '0', context.width),
  }

  const padding = {
    top: parseLength(style['padding-top'] || '0', context.width),
    right: parseLength(style['padding-right'] || '0', context.width),
    bottom: parseLength(style['padding-bottom'] || '0', context.width),
    left: parseLength(style['padding-left'] || '0', context.width),
  }

  const contentWidth =
    context.width - margin.left - margin.right - border.left - border.right - padding.left - padding.right

  const explicitWidth = style.width
  const width = explicitWidth && explicitWidth !== 'auto'
    ? parseLength(explicitWidth, context.width)
    : contentWidth

  const childBoxes: LayoutBox[] = []

  if (display === 'block' && node.children.length > 0) {
    let currentY = context.y + margin.top + border.top + padding.top

    for (let i = 0; i < node.children.length; i++) {
      const child = node.children[i]
      const childWidth = width - padding.left - padding.right

      const childBox = layoutNode(child, {
        x: context.x + margin.left + border.left + padding.left,
        y: currentY,
        width: Math.max(0, childWidth),
      })

      childBoxes.push(childBox)

      // Position next child after this one
      // childBox.y includes child's margin.top, so the border-box bottom is:
      // childBox.y + childBox.height
      // Then add child's margin.bottom for spacing
      const childBorderBoxBottom = childBox.y + childBox.height
      currentY = childBorderBoxBottom + childBox.margin.bottom
    }
  }

  const contentHeight = calculateContentHeight(node, childBoxes, padding)
  const explicitHeight = style.height

  const height = explicitHeight && explicitHeight !== 'auto'
    ? parseLength(explicitHeight, context.width)
    : contentHeight

  return {
    nodeId: node.domRef,
    nodeType: node.nodeType,
    x: context.x + margin.left + border.left + padding.left,
    y: context.y + margin.top + border.top + padding.top,
    width: Math.max(0, width),
    height: Math.max(0, height),
    margin,
    border,
    padding,
    children: childBoxes,
    textContent: node.textContent,
  }
}

function calculateContentHeight(
  node: RenderNode,
  childBoxes: LayoutBox[],
  padding: BoxEdge
): number {
  // For text nodes without children, use fixed height
  if (childBoxes.length === 0) {
    if (node.nodeType === 'text' && node.textContent) {
      return 16
    }
    return 0
  }

  let totalHeight = 0

  // Calculate height based on how children are actually positioned
  // Using margin-bottom for spacing (matching layout positioning)
  for (let i = 0; i < childBoxes.length; i++) {
    const child = childBoxes[i]
    totalHeight += child.height
    // Add margin-bottom for all children except the last
    if (i < childBoxes.length - 1) {
      totalHeight += child.margin.bottom
    }
  }

  return totalHeight + padding.top + padding.bottom
}

export function computeLayout(renderTree: RenderNode): LayoutBox[] {
  const boxes: LayoutBox[] = []

  const rootBox = layoutNode(renderTree, {
    x: 0,
    y: 0,
    width: DEFAULT_CONTAINER_WIDTH,
  })

  function collectBoxes(box: LayoutBox): void {
    boxes.push(box)
    for (const child of box.children) {
      collectBoxes(child)
    }
  }

  collectBoxes(rootBox)

  return boxes
}
