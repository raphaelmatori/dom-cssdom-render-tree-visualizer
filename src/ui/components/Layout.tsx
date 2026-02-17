import { type ReactNode } from 'react'

interface PanelProps {
  title: string
  children: ReactNode
  width?: string
}

export function Panel({ title, children, width = '300px' }: PanelProps) {
  return (
    <div
      style={{
        width,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--border)',
        overflow: 'hidden',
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
        {title}
      </div>
      <div
        style={{
          flex: 1,
          overflow: 'auto',
          padding: '8px',
        }}
      >
        {children}
      </div>
    </div>
  )
}
