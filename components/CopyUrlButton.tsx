'use client'

import { useState } from 'react'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

export default function CopyUrlButton({ proposalId }: { proposalId: string }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    const url = `${window.location.origin}/p/${proposalId}`
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <button
      onClick={handleCopy}
      style={{
        fontSize: '12px',
        fontFamily: FONT,
        color: copied ? '#15803d' : '#B45309',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        textDecoration: 'underline',
        textUnderlineOffset: '2px',
      }}
    >
      {copied ? 'Copied!' : 'Copy URL'}
    </button>
  )
}
