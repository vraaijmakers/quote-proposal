'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'

type PricingRowInput = {
  label: string
  amountDollars: string
}

const defaultRows: PricingRowInput[] = [
  { label: '', amountDollars: '' },
  { label: '', amountDollars: '' },
  { label: '', amountDollars: '' },
]

const STEPS = [
  {
    label: 'Details confirmed',
    sublabel: 'Your order information has been received',
  },
  {
    label: 'Crafting your proposal',
    sublabel: 'AI is writing a custom proposal for your client…',
  },
  {
    label: 'Preparing your page',
    sublabel: 'Saving and building your shareable proposal link',
  },
]

function GeneratingView({ step }: { step: number }) {
  return (
    <div className="py-8 px-2">
      <div className="mb-10 text-center">
        <div className="text-3xl mb-3">🐝</div>
        <h2 className="text-xl font-semibold text-stone-900 tracking-tight">
          Building your proposal
        </h2>
        <p className="text-stone-400 font-sans text-sm mt-1">
          This usually takes 10–20 seconds
        </p>
      </div>

      {/* Progress bar */}
      <div className="relative mb-10 h-1 bg-stone-100 rounded-full overflow-hidden">
        <div
          className="absolute inset-y-0 left-0 bg-amber-500 rounded-full transition-all duration-700 ease-in-out"
          style={{ width: step === 0 ? '15%' : step === 1 ? '55%' : '90%' }}
        />
      </div>

      {/* Steps */}
      <div className="space-y-6">
        {STEPS.map((s, i) => {
          const done = i < step
          const active = i === step
          const pending = i > step
          return (
            <div key={i} className="flex items-start gap-4">
              {/* Icon */}
              <div className="mt-0.5 flex-shrink-0">
                {done && (
                  <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                    <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
                {active && (
                  <div className="w-6 h-6 rounded-full bg-amber-500 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 rounded-full bg-white animate-pulse" />
                  </div>
                )}
                {pending && (
                  <div className="w-6 h-6 rounded-full border-2 border-stone-200" />
                )}
              </div>
              {/* Text */}
              <div>
                <p className={`text-sm font-medium font-sans ${pending ? 'text-stone-300' : 'text-stone-800'}`}>
                  {s.label}
                </p>
                {(done || active) && (
                  <p className="text-xs text-stone-400 font-sans mt-0.5">{s.sublabel}</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function NewProposalForm() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [clientCompany, setClientCompany] = useState('')
  const [description, setDescription] = useState('')
  const [rows, setRows] = useState<PricingRowInput[]>(defaultRows)
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!loading) return
    // Step 0 immediately, step 1 after 600ms, step 2 triggered by API completing
    const t1 = setTimeout(() => setStep(1), 600)
    return () => clearTimeout(t1)
  }, [loading])

  function updateRow(index: number, field: keyof PricingRowInput, value: string) {
    setRows(prev => prev.map((r, i) => i === index ? { ...r, [field]: value } : r))
  }

  function totalDollars() {
    return rows.reduce((sum, r) => {
      const n = parseFloat(r.amountDollars)
      return sum + (isNaN(n) ? 0 : n)
    }, 0)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const filledRows = rows.filter(r => r.label.trim() && r.amountDollars.trim())
    if (!filledRows.length) {
      setError('Please fill in at least one pricing row.')
      return
    }

    const pricing_rows = filledRows.map(r => ({
      label: r.label.trim(),
      amount: Math.round(parseFloat(r.amountDollars) * 100),
    }))

    setStep(0)
    setLoading(true)

    try {
      const res = await fetch('/api/proposals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, client_company: clientCompany, description, pricing_rows }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Something went wrong')

      setStep(2)
      await new Promise(r => setTimeout(r, 700))
      router.push(`/p/${data.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate proposal')
      setLoading(false)
      setStep(0)
    }
  }

  if (loading) {
    return <GeneratingView step={step} />
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Client Company</label>
          <input
            type="text"
            required
            value={clientCompany}
            onChange={e => setClientCompany(e.target.value)}
            placeholder="Green Meadows Co-op"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">Project Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Spring Honey & Candle Order"
            className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1">Brief Description</label>
        <textarea
          required
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={4}
          placeholder="Describe the order context, the client, and anything you'd like the proposal to emphasize…"
          className="w-full px-3 py-2 border border-stone-300 rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">Pricing Rows</label>
        <div className="space-y-2">
          {rows.map((row, i) => (
            <div key={i} className="flex gap-3 items-center">
              <input
                type="text"
                value={row.label}
                onChange={e => updateRow(i, 'label', e.target.value)}
                placeholder={`Product ${i + 1} (e.g. Wildflower Honey × 12)`}
                className="flex-1 px-3 py-2 border border-stone-300 rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <div className="relative w-32">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 text-sm font-sans">$</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.amountDollars}
                  onChange={e => updateRow(i, 'amountDollars', e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-7 pr-3 py-2 border border-stone-300 rounded-lg text-sm font-sans focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>
          ))}
        </div>
        {totalDollars() > 0 && (
          <p className="text-right text-sm font-medium text-stone-700 font-sans mt-2">
            Total: ${totalDollars().toFixed(2)}
          </p>
        )}
      </div>

      {error && <p className="text-red-600 text-sm font-sans">{error}</p>}

      <button
        type="submit"
        className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium font-sans py-3 rounded-lg transition-colors"
      >
        Generate Proposal
      </button>
    </form>
  )
}
