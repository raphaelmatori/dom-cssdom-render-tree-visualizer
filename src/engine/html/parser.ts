import { parse } from 'parse5'
import { type DOMNode } from '../types'

let idCounter = 0

function generateId(): string {
  return `node-${++idCounter}`
}

function resetIdCounter(): void {
  idCounter = 0
}

type Parse5Node = {
  nodeName: string
  value?: string
  attrs?: Array<{ name: string; value: string }>
  childNodes?: Parse5Node[]
}

function convertNode(node: Parse5Node, parentId?: string): DOMNode {
  if (node.nodeName === '#text') {
    const textContent = node.value?.trim() || ''
    if (!textContent) {
      return {
        id: generateId(),
        type: 'text',
        attributes: {},
        children: [],
        parentId,
        textContent: '',
      }
    }
    return {
      id: generateId(),
      type: 'text',
      attributes: {},
      children: [],
      parentId,
      textContent,
    }
  }

  const id = generateId()

  const attributes: Record<string, string> = {}
  if (node.attrs) {
    for (const attr of node.attrs) {
      attributes[attr.name] = attr.value
    }
  }

  const children: DOMNode[] = []
  if (node.childNodes) {
    for (const child of node.childNodes) {
      const converted = convertNode(child, id)
      if (converted.type === 'text' && !converted.textContent) {
        continue
      }
      children.push(converted)
    }
  }

  return {
    id,
    type: 'element',
    tagName: node.nodeName.toLowerCase(),
    attributes,
    children,
    parentId,
  }
}

export function parseHTML(html: string): DOMNode {
  resetIdCounter()

  const wrappedHtml = `<!DOCTYPE html><html><body>${html}</body></html>`
  const parsed = parse(wrappedHtml) as Parse5Node

  const htmlNode = parsed.childNodes?.find(
    (n: Parse5Node) => n.nodeName === 'html'
  )
  if (!htmlNode) {
    return {
      id: generateId(),
      type: 'element',
      tagName: 'html',
      attributes: {},
      children: [],
    }
  }

  const bodyNode = htmlNode.childNodes?.find(
    (n: Parse5Node) => n.nodeName === 'body'
  )
  if (!bodyNode) {
    return {
      id: generateId(),
      type: 'element',
      tagName: 'body',
      attributes: {},
      children: [],
    }
  }

  return convertNode(bodyNode)
}
