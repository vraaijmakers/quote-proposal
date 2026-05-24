import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { getStripe } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const { proposalId } = await req.json()

  if (!proposalId) {
    return NextResponse.json({ error: 'Missing proposalId' }, { status: 400 })
  }

  const supabase = createServiceClient()

  const { data: proposal } = await supabase
    .from('proposals')
    .select('id, title, client_company, total_amount, status')
    .eq('id', proposalId)
    .single()

  if (!proposal) {
    return NextResponse.json({ error: 'Proposal not found' }, { status: 404 })
  }

  if (proposal.status === 'paid') {
    return NextResponse.json({ error: 'Proposal already paid' }, { status: 409 })
  }

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL

  const session = await getStripe().checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: proposal.total_amount,
          product_data: {
            name: proposal.title,
            description: `Order for ${proposal.client_company}`,
          },
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${baseUrl}/p/${proposalId}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/p/${proposalId}`,
    metadata: { proposalId },
  })

  await supabase
    .from('proposals')
    .update({ stripe_session_id: session.id })
    .eq('id', proposalId)

  return NextResponse.json({ url: session.url })
}
