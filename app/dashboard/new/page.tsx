import Link from 'next/link'
import NewProposalForm from '@/components/NewProposalForm'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

export default function NewProposalPage() {
  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', fontFamily: FONT }}>
      <div style={{ marginBottom: '24px' }}>
        <Link
          href="/dashboard"
          style={{ fontSize: '13px', color: '#B45309', textDecoration: 'none', fontWeight: 400 }}
        >
          ← Back to proposals
        </Link>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1c1917', margin: '10px 0 4px' }}>New Proposal</h1>
        <p style={{ fontSize: '13px', color: '#78716c', margin: 0 }}>
          Fill in the details and AI will write the full proposal for you.
        </p>
      </div>

      <div style={{
        backgroundColor: '#fff',
        borderRadius: '12px',
        border: '1px solid #fde68a',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
        padding: '28px',
      }}>
        <NewProposalForm />
      </div>
    </div>
  )
}
