import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import LogoutButton from '@/components/LogoutButton'
import AccessibilityToolbar from '@/components/AccessibilityToolbar'

const FONT = "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <>
      <div style={{ minHeight: '100vh', backgroundColor: '#fffdf8', fontFamily: FONT }}>
        <header style={{
          position: 'sticky', top: 0, zIndex: 50,
          backgroundColor: 'rgba(254, 243, 199, 0.95)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid #fde68a',
          padding: '12px 32px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <Link
            href="/dashboard"
            aria-label="Honey & Hive — back to proposals"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
          >
            <span aria-hidden="true" style={{ fontSize: '20px' }}>🍯</span>
            <span style={{ fontSize: '15px', color: '#92400E', fontWeight: 600 }}>Honey &amp; Hive</span>
          </Link>
          <LogoutButton />
        </header>
        <main style={{ maxWidth: '960px', margin: '0 auto', padding: '40px 32px' }}>
          {children}
        </main>
      </div>
      <AccessibilityToolbar />
    </>
  )
}
