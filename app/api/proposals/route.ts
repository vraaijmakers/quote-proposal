import { NextRequest, NextResponse } from 'next/server'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { getAnthropic } from '@/lib/anthropic'
import type { PricingRow } from '@/lib/types'

const SYSTEM_PROMPT = `You are a professional proposal writer for Honey & Hive, a premium artisan bee products business.

Write a complete, compelling business proposal as clean semantic HTML. Use ONLY these tags: <section>, <h2>, <p>, <ul>, <li>, <table>, <thead>, <tbody>, <tr>, <th>, <td>, <strong>, <em>. No classes, no inline styles, no divs, no markdown.

Produce exactly this structure:

<section>
  <h2>Executive Summary</h2>
  <p>2-3 warm, personal sentences about this partnership and what makes it special.</p>
</section>

<section>
  <h2>About Our Products</h2>
  <p>Describe each product from the pricing list with rich sensory detail — taste, scent, texture, origin, how it was harvested. Make the reader almost taste and smell the honey. Write one paragraph per product.</p>
</section>

<section>
  <h2>Proposed Order</h2>
  <table>
    <thead><tr><th>Product</th><th>Price</th></tr></thead>
    <tbody>
      <tr><td>Product name</td><td>$X.XX</td></tr>
      <tr><td><strong>Total</strong></td><td><strong>$X.XX</strong></td></tr>
    </tbody>
  </table>
</section>

<section>
  <h2>Why Choose Honey & Hive</h2>
  <ul>
    <li>Raw &amp; unfiltered — never heated above hive temperature</li>
    <li>Small-batch production — each jar is hand-labelled</li>
    <li>Sustainably harvested — our bees, our land, our responsibility</li>
    <li>Locally sourced — every drop traced to our own hives</li>
  </ul>
</section>

<section>
  <h2>Terms &amp; Conditions</h2>
  <ul>
    <li>Payment is due upon signing this proposal</li>
    <li>Delivery within 14 business days of confirmed payment</li>
    <li>100% satisfaction guarantee — if you are not happy, we make it right</li>
    <li>Products shipped in insulated packaging to preserve quality</li>
  </ul>
</section>

<section>
  <h2>Next Steps</h2>
  <p>A warm closing paragraph inviting them to sign and pay below. Express genuine excitement.</p>
</section>

Tone: warm, artisan, trustworthy, premium. Output only the HTML sections — no preamble, no markdown, no code fences.`

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const { title, client_company, description, pricing_rows } = body as {
    title: string
    client_company: string
    description: string
    pricing_rows: PricingRow[]
  }

  if (!title || !client_company || !description || !pricing_rows?.length) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const total_amount = pricing_rows.reduce((sum, row) => sum + row.amount, 0)

  const pricingList = pricing_rows
    .map(r => `- ${r.label}: $${(r.amount / 100).toFixed(2)}`)
    .join('\n')

  const userPrompt = `Write a proposal for the following order:

Client Company: ${client_company}
Project Title: ${title}

Description from client:
${description}

Products & Pricing:
${pricingList}

Total: $${(total_amount / 100).toFixed(2)}`

  const message = await getAnthropic().messages.create({
    model: 'claude-opus-4-6',
    max_tokens: 2048,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  })

  const content = message.content[0].type === 'text' ? message.content[0].text : ''

  const serviceClient = createServiceClient()
  const { data: proposal, error } = await serviceClient
    .from('proposals')
    .insert({
      owner_id: user.id,
      title,
      client_company,
      description,
      pricing_rows,
      total_amount,
      content,
      status: 'draft',
    })
    .select('id')
    .single()

  if (error) {
    console.error('DB insert error:', error)
    return NextResponse.json({ error: 'Failed to save proposal' }, { status: 500 })
  }

  return NextResponse.json({ id: proposal.id })
}
