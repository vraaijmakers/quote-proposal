import ConfettiBlast from '@/components/ConfettiBlast'
import AccessibilityToolbar from '@/components/AccessibilityToolbar'
import { createServiceClient } from '@/lib/supabase/server'
import type { Proposal } from '@/lib/types'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

function formatAmount(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

export default async function SuccessPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createServiceClient()

  const { data: proposal } = await supabase
    .from('proposals')
    .select('title, client_name, total_amount')
    .eq('id', id)
    .single()

  const p = proposal as Proposal | null

  return (
    <>
      <div style={{ minHeight: '100vh', backgroundColor: '#fffdf8', fontFamily: FONT }}>
        {/* Nav */}
        <div style={{
          backgroundColor: 'rgba(254, 243, 199, 0.95)',
          borderBottom: '1px solid #fde68a',
          padding: '12px 32px',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span aria-hidden="true" style={{ fontSize: '18px' }}>🍯</span>
          <span style={{ fontSize: '13px', color: '#92400E', fontWeight: 500 }}>Honey &amp; Hive · Artisan Bee Products</span>
        </div>

        {/* Content */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 53px)', padding: '40px 24px' }}>
          <ConfettiBlast />
          <div style={{ textAlign: 'center', maxWidth: '420px' }}>
            <div style={{ fontSize: '56px', marginBottom: '20px' }}>🍯</div>
            <h1 style={{ fontSize: '28px', fontWeight: 700, color: '#78350F', margin: '0 0 10px', letterSpacing: '-0.02em' }}>
              Payment Received!
            </h1>
            {p && (
              <p style={{ fontSize: '15px', color: '#555', margin: '0 0 6px' }}>
                Thank you{p.client_name ? `, ${p.client_name}` : ''}!
              </p>
            )}
            {p && (
              <p style={{ fontSize: '14px', color: '#78716c', margin: '0 0 28px', lineHeight: 1.6 }}>
                Your order of <strong style={{ color: '#78350F' }}>{formatAmount(p.total_amount)}</strong> has been confirmed.
                We&apos;ll be in touch shortly with delivery details.
              </p>
            )}
            <p style={{ fontSize: '12px', color: '#b8a99a', margin: 0 }}>
              You&apos;ll receive a confirmation email soon.
            </p>
          </div>
        </div>

        {/* Footer */}
        <footer style={{ backgroundColor: '#fef3c7', borderTop: '1px solid #fde68a', padding: '20px 32px', textAlign: 'center' }}>
          <p style={{ fontSize: '12px', color: '#92400E', margin: 0 }}>Honey &amp; Hive · Artisan Bee Products</p>
        </footer>
      </div>
      <AccessibilityToolbar />
    </>
  )
}
