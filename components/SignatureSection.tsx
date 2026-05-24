'use client'

import { useRef, useState, useEffect } from 'react'
import SignatureCanvas from 'react-signature-canvas'
import type { ProposalStatus } from '@/lib/types'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '11px',
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: '#999',
  marginBottom: '8px',
  fontFamily: FONT,
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  border: '1px solid #e0e0e0',
  backgroundColor: '#fff',
  color: '#111',
  fontSize: '14px',
  fontFamily: FONT,
  outline: 'none',
  boxSizing: 'border-box',
  borderRadius: 0,
}

export default function SignatureSection({
  proposalId,
  initialStatus,
}: {
  proposalId: string
  initialStatus: ProposalStatus
}) {
  const sigPadRef = useRef<SignatureCanvas>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status] = useState(initialStatus)

  useEffect(() => {
    function resizeCanvas() {
      if (!containerRef.current || !sigPadRef.current) return
      const canvas = sigPadRef.current.getCanvas()
      canvas.width = containerRef.current.clientWidth
      canvas.height = 140
      sigPadRef.current.clear()
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)
    return () => window.removeEventListener('resize', resizeCanvas)
  }, [])

  async function handleSign() {
    if (!name.trim()) { setError('Please enter your full name.'); return }
    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email address.'); return }
    if (!sigPadRef.current || sigPadRef.current.isEmpty()) {
      setError('Please draw your signature.')
      return
    }

    setError(null)
    setLoading(true)

    try {
      const signatureDataUrl = sigPadRef.current.getTrimmedCanvas().toDataURL('image/png')

      const signRes = await fetch('/api/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId, signatureDataUrl, clientName: name, clientEmail: email }),
      })
      if (!signRes.ok) {
        const d = await signRes.json()
        throw new Error(d.error ?? 'Failed to sign proposal')
      }

      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proposalId }),
      })
      if (!checkoutRes.ok) {
        const d = await checkoutRes.json()
        throw new Error(d.error ?? 'Failed to start checkout')
      }

      const { url } = await checkoutRes.json()
      window.location.href = url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setLoading(false)
    }
  }

  if (status === 'signed' || status === 'paid') {
    return (
      <div style={{ padding: '48px 0', textAlign: 'center', fontFamily: FONT }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p style={{ fontSize: '18px', fontWeight: 600, color: '#111', margin: '0 0 6px' }}>
          {status === 'paid' ? 'Order confirmed — thank you!' : 'Signed · Awaiting payment'}
        </p>
        <p style={{ fontSize: '14px', color: '#999', margin: 0 }}>We will be in touch shortly.</p>
      </div>
    )
  }

  return (
    <div style={{ fontFamily: FONT }}>
      {/* Name + Email */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
        <div>
          <label style={labelStyle}>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Jane Smith"
            style={inputStyle}
          />
        </div>
        <div>
          <label style={labelStyle}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="jane@example.com"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Signature pad */}
      <div style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Signature</label>
          <button
            type="button"
            onClick={() => sigPadRef.current?.clear()}
            style={{ fontSize: '12px', color: '#bbb', background: 'none', border: 'none', cursor: 'pointer', fontFamily: FONT, padding: 0 }}
          >
            Clear
          </button>
        </div>
        <div
          ref={containerRef}
          style={{ border: '1px solid #e0e0e0', backgroundColor: '#fff', cursor: 'crosshair', overflow: 'hidden' }}
        >
          <SignatureCanvas
            ref={sigPadRef}
            penColor="#111"
            canvasProps={{ style: { width: '100%', height: '140px', display: 'block' } }}
          />
        </div>
        <p style={{ fontSize: '12px', color: '#bbb', marginTop: '6px' }}>Draw your signature above</p>
      </div>

      {/* Error */}
      {error && (
        <p style={{ fontSize: '13px', color: '#e53e3e', marginBottom: '16px' }}>{error}</p>
      )}

      {/* CTA button */}
      <button
        onClick={handleSign}
        disabled={loading}
        style={{
          width: '100%',
          backgroundColor: loading ? '#555' : '#111',
          color: '#fff',
          border: 'none',
          padding: '18px',
          fontSize: '14px',
          fontWeight: 500,
          letterSpacing: '0.05em',
          cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: FONT,
          transition: 'background-color 0.2s',
          borderRadius: 0,
        }}
      >
        {loading ? 'Processing…' : 'Confirm Order →'}
      </button>

      <p style={{ fontSize: '12px', textAlign: 'center', color: '#bbb', marginTop: '12px' }}>
        By signing, you agree to the terms outlined in this proposal.
      </p>
    </div>
  )
}
