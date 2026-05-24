import Link from 'next/link'
import type { Proposal } from '@/lib/types'
import Badge from '@/components/ui/Badge'
import CopyUrlButton from '@/components/CopyUrlButton'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

function formatAmount(cents: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ProposalCard({ proposal }: { proposal: Proposal }) {
  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: '12px',
      border: '1px solid #fde68a',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      fontFamily: FONT,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <div>
          <h2 style={{ fontSize: '15px', fontWeight: 600, color: '#1c1917', margin: '0 0 3px', lineHeight: 1.3 }}>
            {proposal.title}
          </h2>
          <p style={{ fontSize: '13px', color: '#78716c', margin: 0 }}>{proposal.client_company}</p>
        </div>
        <Badge status={proposal.status} />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px' }}>
        <span style={{ color: '#78350F', fontWeight: 600 }}>{formatAmount(proposal.total_amount)}</span>
        <span style={{ color: '#a8a29e', fontSize: '12px' }}>{formatDate(proposal.created_at)}</span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingTop: '8px', borderTop: '1px solid #fef3c7' }}>
        <CopyUrlButton proposalId={proposal.id} />
        <Link
          href={`/p/${proposal.id}`}
          style={{ fontSize: '12px', color: '#92400E', textDecoration: 'none', fontWeight: 500 }}
        >
          View →
        </Link>
        {proposal.client_email && (
          <span style={{ fontSize: '12px', color: '#a8a29e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {proposal.client_email}
          </span>
        )}
      </div>
    </div>
  )
}
