import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import ProposalCard from '@/components/ProposalCard'
import type { Proposal } from '@/lib/types'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: proposals } = await supabase
    .from('proposals')
    .select('*')
    .eq('owner_id', user!.id)
    .order('created_at', { ascending: false })

  return (
    <div style={{ fontFamily: FONT }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#1c1917', margin: '0 0 4px' }}>Proposals</h1>
          <p style={{ fontSize: '13px', color: '#78716c', margin: 0 }}>
            {proposals?.length ?? 0} proposal{proposals?.length !== 1 ? 's' : ''}
          </p>
        </div>
        <Link
          href="/dashboard/new"
          style={{
            backgroundColor: '#D97706',
            color: '#fff',
            textDecoration: 'none',
            fontSize: '13px',
            fontWeight: 600,
            padding: '10px 20px',
            borderRadius: '6px',
            letterSpacing: '0.02em',
          }}
        >
          + New Proposal
        </Link>
      </div>

      {!proposals?.length ? (
        <div style={{ textAlign: 'center', padding: '80px 0', color: '#a8a29e' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🐝</div>
          <p style={{ fontSize: '14px', margin: 0 }}>No proposals yet. Create your first one!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {proposals.map((p: Proposal) => (
            <ProposalCard key={p.id} proposal={p} />
          ))}
        </div>
      )}
    </div>
  )
}
