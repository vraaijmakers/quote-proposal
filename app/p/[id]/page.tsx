import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import SignatureSection from '@/components/SignatureSection'
import AccessibilityToolbar from '@/components/AccessibilityToolbar'
import type { Proposal } from '@/lib/types'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

// Honeycomb SVG background (inline, no external request)
const HONEYCOMB_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='98'%3E%3Cpolygon points='28,2 54,16 54,46 28,60 2,46 2,16' fill='none' stroke='rgba(255,255,255,0.07)' stroke-width='1'/%3E%3Cpolygon points='28,50 54,64 54,94 28,108 2,94 2,64' fill='none' stroke='rgba(255,255,255,0.07)' stroke-width='1'/%3E%3C/svg%3E")`

function formatAmount(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

export default async function ProposalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createServiceClient()

  const { data: proposal } = await supabase
    .from('proposals')
    .select('*')
    .eq('id', id)
    .single()

  if (!proposal) notFound()

  const p = proposal as Proposal
  const isHtml = p.content.trimStart().startsWith('<')

  return (
    <>
      <div style={{ minHeight: '100vh', backgroundColor: '#fffdf8', fontFamily: FONT }}>

        {/* ── Sticky nav ── */}
        <div
          role="banner"
          style={{
            position: 'sticky', top: 0, zIndex: 50,
            backgroundColor: 'rgba(254, 243, 199, 0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid #fde68a',
            padding: '12px 32px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <a
              href="/dashboard"
              aria-label="Back to proposals overview"
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                textDecoration: 'none',
              }}
            >
              <span aria-hidden="true" style={{ fontSize: '18px' }}>🍯</span>
              <span style={{ fontSize: '13px', color: '#92400E', fontWeight: 500 }}>Honey &amp; Hive</span>
            </a>
            <a
              href="/dashboard"
              aria-label="Cancel and return to proposals overview"
              style={{
                fontSize: '12px',
                color: '#B45309',
                textDecoration: 'none',
                fontWeight: 400,
                opacity: 0.8,
              }}
            >
              ← Back to proposals
            </a>
          </div>
          <a
            href="#sign-section"
            aria-label="Jump to sign and pay section"
            style={{
              backgroundColor: '#D97706',
              color: '#fff',
              padding: '8px 20px',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.05em',
              textDecoration: 'none',
              display: 'inline-block',
              borderRadius: '4px',
            }}
          >
            Sign &amp; Pay →
          </a>
        </div>

        {/* ── Hero ── */}
        <div
          role="heading"
          aria-level={1}
          style={{
            background: `linear-gradient(135deg, #78350F 0%, #92400E 50%, #B45309 100%)`,
            backgroundImage: `${HONEYCOMB_BG}, linear-gradient(135deg, #78350F 0%, #92400E 50%, #B45309 100%)`,
            color: '#fff',
            padding: '80px 32px',
            textAlign: 'center',
          }}
        >
          <p style={{ fontSize: '11px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: '16px', fontWeight: 400 }}>
            Honey &amp; Hive · Artisan Bee Products
          </p>
          <h1 style={{ fontSize: 'clamp(2rem, 5vw, 3.25rem)', fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 12px', lineHeight: 1.15, fontFamily: FONT, color: '#FEF9C3' }}>
            {p.title}
          </h1>
          <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.6)', fontWeight: 300, margin: 0 }}>
            Prepared for <strong style={{ color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{p.client_company}</strong>
          </p>
          {/* Total pill */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '10px',
            background: 'rgba(0,0,0,0.25)',
            border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: '999px',
            padding: '10px 28px',
            marginTop: '28px',
          }}>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.5)', fontWeight: 300 }}>Total value</span>
            <span style={{ fontSize: '22px', fontWeight: 700, color: '#FCD34D' }}>{formatAmount(p.total_amount)}</span>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ maxWidth: '720px', margin: '0 auto', padding: '0 32px' }}>

          {/* Proposal content */}
          <div className="pc" style={{ padding: '64px 0' }}>
            {isHtml
              ? <div dangerouslySetInnerHTML={{ __html: p.content }} />
              : <div style={{ color: '#333', lineHeight: 1.85, whiteSpace: 'pre-wrap', fontSize: '15px' }}>{p.content}</div>
            }
          </div>

          {/* Warm divider */}
          <div style={{ borderTop: '1px solid #fde68a' }} />

          {/* Order summary */}
          <section aria-label="Order summary" style={{ padding: '56px 0' }}>
            <p style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#92400E', marginBottom: '24px', fontWeight: 500 }}>
              Order Summary
            </p>
            <dl>
              {p.pricing_rows.map((row, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid #fef3c7' }}>
                  <dt style={{ fontSize: '14px', color: '#333', fontWeight: 400 }}>{row.label}</dt>
                  <dd style={{ fontSize: '14px', color: '#78350F', fontWeight: 500, margin: 0 }}>{formatAmount(row.amount)}</dd>
                </div>
              ))}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '20px' }}>
                <dt style={{ fontSize: '16px', color: '#111', fontWeight: 700 }}>Total Due</dt>
                <dd style={{ fontSize: '24px', color: '#78350F', fontWeight: 700, margin: 0 }}>{formatAmount(p.total_amount)}</dd>
              </div>
            </dl>
          </section>

          {/* Warm divider */}
          <div style={{ borderTop: '1px solid #fde68a' }} />

          {/* Signature section */}
          <section
            id="sign-section"
            aria-label="Sign and confirm your order"
            style={{ padding: '56px 0' }}
          >
            <p style={{ fontSize: '11px', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#92400E', marginBottom: '28px', fontWeight: 500 }}>
              Confirm Your Order
            </p>
            <SignatureSection proposalId={p.id} initialStatus={p.status} />
          </section>

        </div>

        {/* ── Footer ── */}
        <footer style={{ backgroundColor: '#fef3c7', borderTop: '1px solid #fde68a', padding: '28px 32px' }}>
          <div style={{ maxWidth: '720px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span aria-hidden="true">🍯</span>
              <p style={{ fontSize: '12px', color: '#92400E', margin: 0, fontWeight: 500 }}>Honey &amp; Hive · Artisan Bee Products</p>
            </div>
            <p style={{ fontSize: '12px', color: '#B45309', margin: 0 }}>
              Prepared {new Date(p.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
        </footer>

      </div>

      {/* Accessibility toolbar — floats bottom-right */}
      <AccessibilityToolbar />
    </>
  )
}
