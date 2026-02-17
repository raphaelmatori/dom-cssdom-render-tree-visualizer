import { type DOMNode, type CSSRule, type ComputedStyle, type CascadeMatch } from '../types'

const DEFAULT_STYLE: ComputedStyle = {
  display: 'block',
  'margin-top': '0',
  'margin-right': '0',
  'margin-bottom': '0',
  'margin-left': '0',
  'padding-top': '0',
  'padding-right': '0',
  'padding-bottom': '0',
  'padding-left': '0',
  'border-top-width': '0',
  'border-right-width': '0',
  'border-bottom-width': '0',
  'border-left-width': '0',
  'border-top-style': 'none',
  'border-right-style': 'none',
  'border-bottom-style': 'none',
  'border-left-style': 'none',
  width: 'auto',
  height: 'auto',
  'font-size': '16px',
  'font-family': 'sans-serif',
  'line-height': '1.5',
  color: '#000000',
  'background-color': 'transparent',
  'background-image': 'none',
  position: 'static',
  top: 'auto',
  right: 'auto',
  bottom: 'auto',
  left: 'auto',
  'text-align': 'left',
  'font-weight': 'normal',
  'font-style': 'normal',
}

function findAncestor(parentId: string | undefined, root: DOMNode): DOMNode | undefined {
  if (!parentId) return undefined

  function search(node: DOMNode): DOMNode | undefined {
    if (node.id === parentId) return node
    for (const child of node.children) {
      const found = search(child)
      if (found) return found
    }
    return undefined
  }

  return search(root)
}

function matchesSelector(node: DOMNode, selectors: CSSRule['selectors'], root: DOMNode): boolean {
  if (!selectors.length) return false

  let currentNode: DOMNode | undefined = node
  let selectorIndex = selectors.length - 1

  while (currentNode && selectorIndex >= 0) {
    const selector = selectors[selectorIndex]

    if (selector.type === 'universal') {
      if (selectorIndex === 0) return true
      selectorIndex--
      continue
    }

    if (selector.type === 'type') {
      if (currentNode.type !== 'element') {
        currentNode = findAncestor(currentNode.parentId, root)
        continue
      }
      if (currentNode.tagName === selector.value || selector.value === '*') {
        if (selectorIndex === 0) return true
        selectorIndex--
      }
      currentNode = findAncestor(currentNode.parentId, root)
      continue
    }

    if (selector.type === 'class') {
      const classAttr = currentNode.attributes.class || ''
      const classes = classAttr.split(/\s+/).filter(Boolean)
      if (classes.includes(selector.value)) {
        if (selectorIndex === 0) return true
        selectorIndex--
      }
      currentNode = findAncestor(currentNode.parentId, root)
      continue
    }

    if (selector.type === 'id') {
      if (currentNode.attributes.id === selector.value) {
        if (selectorIndex === 0) return true
        selectorIndex--
      }
      currentNode = findAncestor(currentNode.parentId, root)
      continue
    }

    currentNode = findAncestor(currentNode.parentId, root)
  }

  return false
}

export function findMatchingRules(
  node: DOMNode,
  cssRules: CSSRule[],
  root: DOMNode
): CascadeMatch[] {
  const matches: CascadeMatch[] = []

  for (const rule of cssRules) {
    if (matchesSelector(node, rule.selectors, root)) {
      for (const decl of rule.declarations) {
        matches.push({
          rule,
          declaration: decl,
          specificity: rule.specificity,
          sourceOrder: rule.sourceOrder,
        })
      }
    }
  }

  matches.sort((a, b) => {
    if (a.declaration.important !== b.declaration.important) {
      return a.declaration.important ? -1 : 1
    }

    const specDiff = compareSpecificity(a.specificity, b.specificity)
    if (specDiff !== 0) return specDiff

    return a.sourceOrder - b.sourceOrder
  })

  return matches
}

function compareSpecificity(a: number[], b: number[]): number {
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) return b[i] - a[i]
  }
  return 0
}

function mergeDeclarations(matches: CascadeMatch[]): ComputedStyle {
  const computed: ComputedStyle = { ...DEFAULT_STYLE }

  const propertyPriority: Record<string, number> = {}

  for (const match of matches) {
    const prop = match.declaration.property
    const priority = match.declaration.important ? 1 : 0

    if (!(prop in propertyPriority) || priority >= propertyPriority[prop]) {
      propertyPriority[prop] = priority
      computed[prop] = match.declaration.value
    }
  }

  return computed
}

export function computeStyles(
  domTree: DOMNode,
  cssRules: CSSRule[]
): Record<string, ComputedStyle> {
  const computedStyles: Record<string, ComputedStyle> = {}

  function traverse(node: DOMNode): void {
    if (node.type === 'element') {
      const matches = findMatchingRules(node, cssRules, domTree)
      const computed = mergeDeclarations(matches)
      computedStyles[node.id] = computed
    }

    for (const child of node.children) {
      traverse(child)
    }
  }

  traverse(domTree)

  return computedStyles
}

export function getMatchedRulesForNode(
  node: DOMNode,
  cssRules: CSSRule[]
): CascadeMatch[] {
  if (node.type !== 'element') return []
  return findMatchingRules(node, cssRules, node)
}
