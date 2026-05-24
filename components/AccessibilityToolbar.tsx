'use client'

import { useState, useEffect } from 'react'

type FontSize = 'normal' | 'large' | 'xl'
type Contrast = 'normal' | 'high'

export default function AccessibilityToolbar() {
  const [open, setOpen] = useState(false)
  const [fontSize, setFontSize] = useState<FontSize>('normal')
  const [contrast, setContrast] = useState<Contrast>('normal')

  // Restore from localStorage on mount
  useEffect(() => {
    const savedSize = (localStorage.getItem('a11y-font') as FontSize) || 'normal'
    const savedContrast = (localStorage.getItem('a11y-contrast') as Contrast) || 'normal'
    applyFontSize(savedSize)
    applyContrast(savedContrast)
    setFontSize(savedSize)
    setContrast(savedContrast)
  }, [])

  function applyFontSize(size: FontSize) {
    document.body.classList.remove('a11y-text-lg', 'a11y-text-xl')
    if (size === 'large') document.body.classList.add('a11y-text-lg')
    if (size === 'xl') document.body.classList.add('a11y-text-xl')
  }

  function applyContrast(c: Contrast) {
    document.body.classList.remove('a11y-high-contrast')
    if (c === 'high') document.body.classList.add('a11y-high-contrast')
  }

  function handleFontSize(size: FontSize) {
    setFontSize(size)
    applyFontSize(size)
    localStorage.setItem('a11y-font', size)
  }

  function handleContrast() {
    const next: Contrast = contrast === 'normal' ? 'high' : 'normal'
    setContrast(next)
    applyContrast(next)
    localStorage.setItem('a11y-contrast', next)
  }

  const btnBase: React.CSSProperties = {
    border: '1px solid #e0e0e0',
    backgroundColor: '#fff',
    cursor: 'pointer',
    borderRadius: '4px',
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif",
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }

  return (
    <div
      role="region"
      aria-label="Accessibility options"
      style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}
    >
      {/* Panel */}
      {open && (
        <div
          role="toolbar"
          aria-label="Text and contrast controls"
          style={{
            backgroundColor: '#fff',
            border: '1px solid #e0e0e0',
            borderRadius: '12px',
            padding: '16px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            minWidth: '220px',
          }}
        >
          {/* Font size */}
          <p style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#999', margin: '0 0 10px', fontFamily: "inherit" }}>
            Text Size
          </p>
          <div style={{ display: 'flex', gap: '6px', marginBottom: '16px' }}>
            {(['normal', 'large', 'xl'] as FontSize[]).map((size, i) => (
              <button
                key={size}
                onClick={() => handleFontSize(size)}
                aria-pressed={fontSize === size}
                aria-label={`Text size ${size}`}
                style={{
                  ...btnBase,
                  flex: 1,
                  padding: '8px',
                  fontSize: [14, 17, 20][i],
                  fontWeight: fontSize === size ? 700 : 400,
                  backgroundColor: fontSize === size ? '#92400E' : '#fff',
                  color: fontSize === size ? '#fff' : '#333',
                  borderColor: fontSize === size ? '#92400E' : '#e0e0e0',
                }}
              >
                A
              </button>
            ))}
          </div>

          {/* High contrast */}
          <p style={{ fontSize: '11px', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#999', margin: '0 0 10px' }}>
            Contrast
          </p>
          <button
            onClick={handleContrast}
            aria-pressed={contrast === 'high'}
            aria-label={contrast === 'high' ? 'Disable high contrast' : 'Enable high contrast'}
            style={{
              ...btnBase,
              width: '100%',
              padding: '9px',
              fontSize: '13px',
              fontWeight: 500,
              backgroundColor: contrast === 'high' ? '#111' : '#fff',
              color: contrast === 'high' ? '#fff' : '#333',
              borderColor: contrast === 'high' ? '#111' : '#e0e0e0',
              gap: '6px',
            }}
          >
            <span aria-hidden="true">◑</span>
            {contrast === 'high' ? 'High Contrast On' : 'Standard Contrast'}
          </button>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        aria-controls="a11y-panel"
        aria-label="Accessibility options"
        title="Accessibility options"
        style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          backgroundColor: '#D97706',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '20px',
        }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth={2}>
          <circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none" />
          <path strokeLinecap="round" d="M5 9h14M9 9v11M15 9v5M12 14v6" />
        </svg>
      </button>
    </div>
  )
}
