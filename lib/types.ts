export type PricingRow = {
  label: string
  amount: number // in cents
}

export type ProposalStatus = 'draft' | 'sent' | 'signed' | 'paid'

export type Proposal = {
  id: string
  owner_id: string
  title: string
  client_company: string
  description: string
  pricing_rows: PricingRow[]
  total_amount: number // in cents
  content: string
  status: ProposalStatus
  client_name?: string
  client_email?: string
  signature_data_url?: string
  stripe_session_id?: string
  created_at: string
  updated_at: string
}
