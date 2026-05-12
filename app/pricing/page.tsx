import type { Metadata } from 'next'
import Link from 'next/link'
import { Check, ArrowRight } from 'lucide-react'
import { PublicNav } from '@/components/public/PublicNav'
import { PublicFooter } from '@/components/public/PublicFooter'

export const metadata: Metadata = {
  title: 'Pricing — TrackHub',
  description: 'Simple, transparent pricing for musicians and production teams.',
}

const plans = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'For solo producers getting started.',
    cta: 'Get started free',
    href: '/signup',
    highlight: false,
    features: [
      '1 workspace',
      'Up to 5 projects',
      '2 GB storage',
      'Unlimited tracks & versions',
      'Waveform review & playback',
      'Timestamp comments',
      'Up to 3 collaborators',
    ],
  },
  {
    name: 'Pro',
    price: '$12',
    period: 'per month',
    description: 'For serious producers who need more space and team features.',
    cta: 'Start Pro trial',
    href: '/signup?plan=pro',
    highlight: true,
    features: [
      '5 workspaces',
      'Unlimited projects',
      '50 GB storage',
      'Unlimited tracks & versions',
      'Real-time comments',
      'Role-based access control',
      'Up to 10 collaborators',
      'Activity feed & audit log',
      'Priority support',
    ],
  },
  {
    name: 'Team',
    price: '$39',
    period: 'per month',
    description: 'For studios and production teams working at scale.',
    cta: 'Contact us',
    href: '/about#contact',
    highlight: false,
    features: [
      'Unlimited workspaces',
      'Unlimited projects',
      '500 GB storage',
      'Unlimited tracks & versions',
      'Everything in Pro',
      'Unlimited collaborators',
      'Custom roles & permissions',
      'SSO / SAML (coming soon)',
      'Dedicated support',
    ],
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--th-bg-deep)' }}>
      <PublicNav />

      <main className="flex-1">
        {/* Hero */}
        <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-20 pb-14 text-center">
          <h1
            className="text-4xl sm:text-5xl font-medium tracking-tight mb-5"
            style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.04em' }}
          >
            Simple, transparent pricing
          </h1>
          <p className="text-base leading-relaxed" style={{ color: 'var(--th-text-secondary)' }}>
            No per-seat fees. No surprise overages. Start free and upgrade when you need more.
          </p>
        </section>

        {/* Pricing cards */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-24">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className="rounded-2xl p-6 border flex flex-col relative"
                style={{
                  background: plan.highlight ? 'var(--th-bg-elevated)' : 'var(--th-bg-surface)',
                  borderColor: plan.highlight ? 'var(--th-brand)' : 'var(--th-border-subtle)',
                }}
              >
                {plan.highlight && (
                  <div
                    className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[11px] font-semibold"
                    style={{ background: 'var(--th-brand)', color: '#fff' }}
                  >
                    Most popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--th-text-primary)' }}>
                    {plan.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span
                      className="text-4xl font-bold tracking-tight"
                      style={{ color: 'var(--th-text-primary)', letterSpacing: '-0.03em' }}
                    >
                      {plan.price}
                    </span>
                    <span className="text-xs" style={{ color: 'var(--th-text-dim)' }}>
                      /{plan.period}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--th-text-muted)' }}>
                    {plan.description}
                  </p>
                </div>

                <Link
                  href={plan.href}
                  className="w-full py-2.5 rounded-xl text-sm font-medium text-center flex items-center justify-center gap-2 mb-6 transition-all hover:opacity-90"
                  style={
                    plan.highlight
                      ? { background: 'var(--th-brand)', color: '#fff' }
                      : {
                          border: '1px solid var(--th-border-default)',
                          color: 'var(--th-text-secondary)',
                          background: 'transparent',
                        }
                  }
                >
                  {plan.cta}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <ul className="flex flex-col gap-2.5 mt-auto">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-xs" style={{ color: 'var(--th-text-secondary)' }}>
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--th-brand)' }} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <p className="text-center text-xs mt-8" style={{ color: 'var(--th-text-dim)' }}>
            All plans include unlimited version history. Storage limits apply to active files only.
          </p>
        </section>
      </main>

      <PublicFooter />
    </div>
  )
}
