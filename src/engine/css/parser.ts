import { type CSSRule, type Selector, type Declaration, type Specificity } from '../types'

let sourceOrderCounter = 0

function resetSourceOrder(): void {
  sourceOrderCounter = 0
}

function calculateSpecificity(selector: string): Specificity {
  let ids = 0
  let classes = 0
  let elements = 0

  let i = 0
  while (i < selector.length) {
    const char = selector[i]

    if (char === '#') {
      ids++
      i++
      continue
    }

    if (char === '.') {
      classes++
      i++
      continue
    }

    if (char === '[') {
      classes++
      const end = selector.indexOf(']', i)
      i = end === -1 ? selector.length : end + 1
      continue
    }

    if (char === ':') {
      if (selector.slice(i, i + 10) === ':not(') {
        const start = i + 5
        const end = selector.indexOf(')', start)
        const innerSelector = selector.slice(start, end)
        const [, c2] = calculateSpecificity(innerSelector)
        classes += c2
        i = end + 1
        continue
      }
      classes++
      i++
      continue
    }

    if (char === '*') {
      i++
      continue
    }

    if (char === ' ' || char === '>' || char === '+' || char === '~') {
      i++
      continue
    }

    if (/[a-zA-Z]/.test(char)) {
      elements++
      while (i < selector.length && /[a-zA-Z0-9_-]/.test(selector[i])) {
        i++
      }
      continue
    }

    i++
  }

  return [ids, classes, elements]
}

function parseSelector(selectorStr: string): Selector[] {
  const selectors: Selector[] = []

  const parts = selectorStr.split(/(?=[>+~ ])/).filter((s) => s.trim())

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim()
    if (!part) continue

    let combinator: Selector['combinator'] | undefined

    if (i > 0) {
      const firstChar = parts[i - 1].trim().slice(-1)
      if (firstChar === '>') combinator = '>'
      else if (firstChar === '+') combinator = '+'
      else if (firstChar === '~') combinator = '~'
      else combinator = ' '
    }

    if (part.startsWith('#')) {
      selectors.push({ type: 'id', value: part.slice(1), combinator })
    } else if (part.startsWith('.')) {
      selectors.push({ type: 'class', value: part.slice(1), combinator })
    } else if (part === '*') {
      selectors.push({ type: 'universal', value: '*', combinator })
    } else {
      selectors.push({ type: 'type', value: part.toLowerCase(), combinator })
    }
  }

  return selectors
}

// Expand CSS shorthands into individual properties
function expandShorthand(property: string, value: string, important: boolean): Declaration[] {
  const declarations: Declaration[] = []
  const parts = value.split(/\s+/).filter(Boolean)

  if (property === 'padding' || property === 'margin') {
    let top, right, bottom, left
    if (parts.length === 1) {
      top = right = bottom = left = parts[0]
    } else if (parts.length === 2) {
      top = bottom = parts[0]
      right = left = parts[1]
    } else if (parts.length === 3) {
      top = parts[0]
      right = left = parts[1]
      bottom = parts[2]
    } else if (parts.length === 4) {
      top = parts[0]
      right = parts[1]
      bottom = parts[2]
      left = parts[3]
    } else {
      return [{ property, value, important }]
    }
    declarations.push({ property: `${property}-top`, value: top, important })
    declarations.push({ property: `${property}-right`, value: right, important })
    declarations.push({ property: `${property}-bottom`, value: bottom, important })
    declarations.push({ property: `${property}-left`, value: left, important })
  } else if (property === 'border') {
    // border: width style color
    if (parts.length >= 1) {
      declarations.push({ property: 'border-top-width', value: parts[0], important })
      declarations.push({ property: 'border-right-width', value: parts[0], important })
      declarations.push({ property: 'border-bottom-width', value: parts[0], important })
      declarations.push({ property: 'border-left-width', value: parts[0], important })
    }
    if (parts.length >= 2) {
      declarations.push({ property: 'border-top-style', value: parts[1], important })
      declarations.push({ property: 'border-right-style', value: parts[1], important })
      declarations.push({ property: 'border-bottom-style', value: parts[1], important })
      declarations.push({ property: 'border-left-style', value: parts[1], important })
    }
  } else if (property === 'background') {
    declarations.push({ property: 'background-color', value, important })
  } else if (property === 'font') {
    // font: style weight size/line-height family
    if (parts.length >= 1) {
      if (parts[0] === 'italic' || parts[0] === 'oblique' || parts[0] === 'normal') {
        declarations.push({ property: 'font-style', value: parts[0], important })
      } else if (!isNaN(Number(parts[0]))) {
        declarations.push({ property: 'font-weight', value: parts[0], important })
      }
    }
    if (parts.length >= 2) {
      const fontSizeIdx = parts.findIndex(p => p.includes('/') || p.endsWith('px') || p.endsWith('em') || p.endsWith('rem') || p.endsWith('%'))
      if (fontSizeIdx !== -1) {
        declarations.push({ property: 'font-size', value: parts[fontSizeIdx].split('/')[0], important })
        if (parts[fontSizeIdx].includes('/')) {
          declarations.push({ property: 'line-height', value: parts[fontSizeIdx].split('/')[1], important })
        }
      }
    }
  } else {
    declarations.push({ property, value, important })
  }

  return declarations
}

// Simplified CSS parser - split by } and extract selector/declarations manually
export function parseCSS(css: string): CSSRule[] {
  resetSourceOrder()

  const rules: CSSRule[] = []

  // Remove comments
  const cleanCss = css.replace(/\/\*[\s\S]*?\*\//g, '')

  // Split by }
  const ruleBlocks = cleanCss.split('}').filter(block => block.trim())

  for (const block of ruleBlocks) {
    const braceIndex = block.indexOf('{')
    if (braceIndex === -1) continue

    const selectorStr = block.substring(0, braceIndex).trim()
    if (!selectorStr) continue

    const declarationsStr = block.substring(braceIndex + 1).trim()
    if (!declarationsStr) continue

    // Parse declarations
    const declarations: Declaration[] = []
    const declParts = declarationsStr.split(';').filter(d => d.trim())

    for (const declPart of declParts) {
      const colonIndex = declPart.indexOf(':')
      if (colonIndex === -1) continue

      const property = declPart.substring(0, colonIndex).trim()
      let value = declPart.substring(colonIndex + 1).trim()

      if (!property || !value) continue

      // Check for !important
      let important = false
      const importantIndex = value.indexOf('!important')
      if (importantIndex !== -1) {
        important = true
        value = value.substring(0, importantIndex).trim()
      }

      // Expand shorthands
      const expanded = expandShorthand(property, value, important)
      declarations.push(...expanded)
    }

    // Handle multiple selectors separated by comma
    const selectorParts = selectorStr.split(',').map(s => s.trim()).filter(s => s)

    for (const selectorPart of selectorParts) {
      const selectors = parseSelector(selectorPart)

      rules.push({
        selectors,
        declarations: [...declarations],
        specificity: calculateSpecificity(selectorPart),
        sourceOrder: sourceOrderCounter++,
      })
    }
  }

  return rules
}
