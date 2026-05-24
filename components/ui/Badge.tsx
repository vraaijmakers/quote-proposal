import type { ProposalStatus } from '@/lib/types'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

const colors: Record<ProposalStatus, { bg: string; color: string }> = {
  draft:  { bg: '#f5f5f4', color: '#57534e' },
  sent:   { bg: '#dbeafe', color: '#1d4ed8' },
  signed: { bg: '#fef3c7', color: '#b45309' },
  paid:   { bg: '#dcfce7', color: '#15803d' },
}

const labels: Record<ProposalStatus, string> = {
  draft:  'Draft',
  sent:   'Sent',
  signed: 'Signed',
  paid:   'Paid',
}

export default function Badge({ status }: { status: ProposalStatus }) {
  const c = colors[status]
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: '999px',
      fontSize: '11px',
      fontWeight: 600,
      fontFamily: FONT,
      backgroundColor: c.bg,
      color: c.color,
      letterSpacing: '0.03em',
      whiteSpace: 'nowrap',
    }}>
      {labels[status]}
    </span>
  )
}
