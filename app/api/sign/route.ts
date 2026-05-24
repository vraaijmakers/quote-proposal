import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { proposalId, signatureDataUrl, clientName, clientEmail } = body

  if (!proposalId || !signatureDataUrl || !clientName || !clientEmail) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  if (!signatureDataUrl.startsWith('data:image/png;base64,')) {
    return NextResponse.json({ error: 'Invalid signature format' }, { status: 400 })
  }

  if (signatureDataUrl.length > 600_000) {
    return NextResponse.json({ error: 'Signature image too large' }, { status: 400 })
  }

  if (!clientEmail.includes('@')) {
    return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  }

  const supabase = createServiceClient()

  const { data: proposal } = await supabase
    .from('proposals')
    .select('id, status')
    .eq('id', proposalId)
    .single()

  if (!proposal) {
    return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
  }

  if (proposal.status === 'signed' || proposal.status === 'paid') {
    return NextResponse.json({ error: 'Proposal already signed' }, { status: 409 })
  }

  const { error } = await supabase
    .from('proposals')
    .update({
      signature_data_url: signatureDataUrl,
      client_name: clientName,
      client_email: clientEmail,
      status: 'signed',
    })
    .eq('id', proposalId)

  if (error) {
    console.error('Sign update error:', error)
    return NextResponse.json({ error: 'Failed to save signature' }, { status: 500 })
  }

  return NextResponse.json({ proposalId })
}
