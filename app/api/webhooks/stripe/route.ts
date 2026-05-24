import { NextRequest, NextResponse } from 'next/server'
import { getStripe } from '@/lib/stripe'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'nodejs'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 })
  }

  let event
  try {
    event = getStripe().webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const proposalId = session.metadata?.proposalId

    if (!proposalId) {
      console.error('No proposalId in session metadata')
      return NextResponse.json({ received: true })
    }

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ received: true })
    }

    const supabase = createServiceClient()

    const { data: proposal } = await supabase
      .from('proposals')
      .select('status')
      .eq('id', proposalId)
      .single()

    if (proposal?.status === 'paid') {
      return NextResponse.json({ received: true })
    }

    const { error } = await supabase
      .from('proposals')
      .update({ status: 'paid' })
      .eq('id', proposalId)

    if (error) {
      console.error('Failed to mark proposal as paid:', error)
      return NextResponse.json({ error: 'DB update failed' }, { status: 500 })
    }
  }

  return NextResponse.json({ received: true })
}
