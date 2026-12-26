import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getServices, getSettings } from '@/lib/data'
import { Reveal } from '@/components/site/Reveal'
import { ServiceIndex } from '@/components/site/ServiceIndex'
import { CtaBand } from '@/components/site/CtaBand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Service catalogue',
  description:
    'Diagnostics, engine repairs, transmissions, brakes, climate, tyres, bodywork, inspections and 24/7 emergency recovery — browse every service, with the price confirmed after assessment.',
}

export default async function ServicesPage() {
  const [settings, services] = await Promise.all([getSettings(), getServices()])

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Services</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line">The full</span>
            <span className="line">index.</span>
          </h1>
          <p className="lead page-head__sub">
            Every job we take on — from a warning light to a full rebuild — with clear timings,
            exactly what is included and a price confirmed after assessment.
          </p>
        </div>
      </div>

      <section className="section">
        <div className="shell">
          <Reveal className="section-head">
            <div>
              <h2 className="display display-md section-head__title">Pick the job. We handle the rest.</h2>
            </div>
            <div className="section-head__aside">
              <p className="lead">
                Search or slide through the categories, tap any service to see what is included, then
                book it directly — or open the full page for the details behind our 12-month
                warranty.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <ServiceIndex services={services} filterable />
          </Reveal>

          <div className="veh-note">
            <p>
              <strong>Not sure which service you need?</strong> Describe the symptoms on the quote
              form and a technician will point you to the right repair — no obligation.
            </p>
            <Link className="btn btn-ghost btn-sm" href="/quote">
              Request a quote
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
