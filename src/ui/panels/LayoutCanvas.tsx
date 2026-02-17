import { useRef, useEffect, useState } from 'react'
import { useEngineStore } from '../../store'

function parseColor(value: string | undefined, isBackground = false): string {
  if (!value || value === 'transparent' || value === 'auto') {
    // For backgrounds, transparent means show canvas background (white)
    // For text, default to black
    return isBackground ? '#ffffff' : '#000000'
  }

  // Handle named colors - comprehensive list
  const namedColors: Record<string, string> = {
    black: '#000000',
    white: '#ffffff',
    red: '#ff0000',
    green: '#008000',
    blue: '#0000ff',
    yellow: '#ffff00',
    orange: '#ffa500',
    purple: '#800080',
    pink: '#ffc0cb',
    gray: '#808080',
    grey: '#808080',
    cyan: '#00ffff',
    magenta: '#ff00ff',
    lime: '#00ff00',
    maroon: '#800000',
    navy: '#000080',
    olive: '#808000',
    silver: '#c0c0c0',
    teal: '#008080',
    fuchsia: '#ff00ff',
    aqua: '#00ffff',
    crimson: '#dc143c',
    indigo: '#4b0082',
    violet: '#ee82ee',
    gold: '#ffd700',
    salmon: '#fa8072',
    coral: '#ff7f50',
    tomato: '#ff6347',
    chocolate: '#d2691e',
    brown: '#a52a2a',
    transparent: '#ffffff',
  }

  const lower = value.toLowerCase()
  if (namedColors[lower]) return namedColors[lower]

  // Handle hex colors
  if (value.startsWith('#')) {
    if (value.length === 4) {
      // #RGB -> #RRGGBB
      return '#' + value[1] + value[1] + value[2] + value[2] + value[3] + value[3]
    }
    return value
  }

  // Handle rgb/rgba
  const rgbMatch = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgbMatch) {
    const r = parseInt(rgbMatch[1]).toString(16).padStart(2, '0')
    const g = parseInt(rgbMatch[2]).toString(16).padStart(2, '0')
    const b = parseInt(rgbMatch[3]).toString(16).padStart(2, '0')
    return `#${r}${g}${b}`
  }

  // Handle hsl/hsla
  const hslMatch = value.match(/hsla?\((\d+),\s*(\d+)%?,\s*(\d+)%?/)
  if (hslMatch) {
    const h = parseInt(hslMatch[1])
    const s = parseInt(hslMatch[2]) / 100
    const l = parseInt(hslMatch[3]) / 100
    return hslToHex(h, s, l)
  }

  return isBackground ? '#ffffff' : '#000000'
}

function hslToHex(h: number, s: number, l: number): string {
  l /= 100
  const a = s * Math.min(l, 1 - l) / 100
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color).toString(16).padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export function LayoutCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const { layoutBoxes, computedStyles, selectedNodeId } = useEngineStore()
  const [size, setSize] = useState({ width: 800, height: 600 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        setSize({ width: Math.floor(width), height: Math.floor(height) })
      }
    })

    observer.observe(container)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = size.width
    canvas.height = size.height

    ctx.fillStyle = '#f8f9fa'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    ctx.strokeStyle = '#e9ecef'
    ctx.font = '10px sans-serif'
    ctx.fillStyle = '#adb5bd'

    for (let i = 0; i < canvas.width; i += 50) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, canvas.height)
      ctx.stroke()
    }

    for (let i = 0; i < canvas.height; i += 50) {
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(canvas.width, i)
      ctx.stroke()
    }

    // Build a map of text node IDs to their parent element IDs
    const textToParent: Record<string, string> = {}
    for (const box of layoutBoxes) {
      if (box.nodeType === 'element' && box.children) {
        for (const child of box.children) {
          if (child.nodeType === 'text') {
            textToParent[child.nodeId] = box.nodeId
          }
        }
      }
    }

    for (const box of layoutBoxes) {
      const isSelected = box.nodeId === selectedNodeId

      // Skip box model drawing for text nodes - they don't have their own margin/border/padding
      // They are contained within their parent element's box
      const isTextNode = box.nodeType === 'text' || (box.nodeType as string) === 'text'

      // For text nodes, inherit style from parent element
      const parentNodeId = textToParent[box.nodeId]
      let style = computedStyles[box.nodeId] || {}
      if (isTextNode && parentNodeId && !style['font-size']) {
        style = computedStyles[parentNodeId] || {}
      }

      // Content area (the actual rendered content)
      const contentX = box.x
      const contentY = box.y
      const contentW = box.width
      const contentH = box.height

      // Draw content background only (no margin/border/padding visualization)
      if (!isTextNode) {
        const bgValue = style.background || style['background-color']
        const bgColor = parseColor(bgValue, true)
        ctx.fillStyle = bgColor
        ctx.fillRect(contentX, contentY, contentW, contentH)
      }

      // Draw text
      if (box.textContent) {
        // Get text color - inherit from parent for text nodes
        const textColorValue = style.color
        const textColor = textColorValue && textColorValue !== 'transparent' ? textColorValue : '#000000'
        ctx.fillStyle = parseColor(textColor, false)

        // Parse font-size from computed styles
        let fontSize = 12 // default
        const fontSizeValue = style['font-size'] || style.fontSize
        if (fontSizeValue) {
          const parsed = parseFloat(fontSizeValue)
          if (!isNaN(parsed)) {
            if (fontSizeValue.includes('px')) {
              fontSize = parsed
            } else if (fontSizeValue.includes('em')) {
              fontSize = parsed * 16
            } else if (fontSizeValue.includes('rem')) {
              fontSize = parsed * 16
            } else {
              fontSize = parsed
            }
          }
        }

        // Parse font-style (italic, oblique, normal)
        const fontStyle = style['font-style'] || style.fontStyle || 'normal'

        // Parse font-weight (bold, normal, 100-900)
        let fontWeight = 'normal'
        const fontWeightValue = style['font-weight'] || style.fontWeight
        if (fontWeightValue) {
          const fw = fontWeightValue.toString().toLowerCase()
          if (fw === 'bold' || fw === 'bolder') {
            fontWeight = 'bold'
          } else if (fw === 'normal' || fw === 'lighter') {
            fontWeight = 'normal'
          } else {
            const num = parseInt(fw)
            if (!isNaN(num)) {
              fontWeight = num >= 700 ? 'bold' : 'normal'
            }
          }
        }

        // Parse line-height for vertical positioning
        let lineHeight = fontSize * 1.5 // default
        const lineHeightValue = style['line-height'] || style.lineHeight
        if (lineHeightValue) {
          const parsed = parseFloat(lineHeightValue)
          if (!isNaN(parsed)) {
            if (lineHeightValue.includes('px')) {
              lineHeight = parsed
            } else if (lineHeightValue.includes('em')) {
              lineHeight = parsed * fontSize
            } else if (lineHeightValue.includes('rem')) {
              lineHeight = parsed * 16
            } else if (lineHeightValue.includes('%')) {
              lineHeight = (parsed / 100) * fontSize
            } else {
              lineHeight = parsed * fontSize
            }
          }
        }

        const fontFamily = style['font-family'] || style.fontFamily || 'sans-serif'
        ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`

        // Position text: use line-height for vertical positioning
        const textY = contentY + lineHeight
        ctx.fillText(box.textContent.slice(0, 30), contentX + 4, textY)

        // Draw underline if text-decoration is underline
        const textDecoration = (style['text-decoration'] || style.textDecoration || '').toLowerCase()
        if (textDecoration.includes('underline')) {
          ctx.beginPath()
          ctx.moveTo(contentX + 4, textY + 1)
          ctx.lineTo(contentX + 4 + ctx.measureText(box.textContent.slice(0, 30)).width, textY + 1)
          ctx.strokeStyle = parseColor(textColor, false)
          ctx.lineWidth = 1
          ctx.stroke()
        }
      }

      // Draw selection outline (only for element nodes)
      if (!isTextNode && isSelected) {
        ctx.strokeStyle = '#f92672'
        ctx.lineWidth = 2
        ctx.strokeRect(contentX, contentY, contentW, contentH)
      }
    }
  }, [layoutBoxes, computedStyles, selectedNodeId, size])

  return (
    <div ref={containerRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
      <canvas
        ref={canvasRef}
        width={size.width}
        height={size.height}
        style={{
          width: '100%',
          height: '100%',
          border: '1px solid var(--border)',
          display: 'block',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '8px',
          right: '8px',
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          padding: '4px 8px',
          borderRadius: '4px',
          fontSize: '10px',
        }}
      >
        <span style={{ color: '#fff' }}>■</span> Content
      </div>
    </div>
  )
}
