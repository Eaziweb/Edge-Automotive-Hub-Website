import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getSettings } from '@/lib/data'
import { telLink } from '@/lib/format'
import { Reveal } from '@/components/site/Reveal'
import { CtaBand } from '@/components/site/CtaBand'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About the workshop',
  description:
    'Independent since 2012. Meet the crew, the equipment and the standard behind every diagnosis, repair and roadside call-out at Edge Automotive Hub.',
}

export default async function AboutPage() {
  const settings = await getSettings()
  const { about } = settings

  return (
    <>
      <div className="page-head">
        <div className="shell">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">About</li>
            </ol>
          </nav>
          <h1 className="page-head__title display display-xl">
            <span className="line display--outline">Built on</span>
            <span className="line">straight talk.</span>
          </h1>
          <p className="lead page-head__sub">{settings.tagline}</p>
        </div>
      </div>

      <section className="section">
        <div className="shell about-grid">
          <Reveal variant="left">
            <div className="about-media">
              {about.image ? (
                <Image
                  src={about.image}
                  alt={`Inside the ${settings.brandName} workshop`}
                  fill
                  sizes="(max-width: 920px) 100vw, 46vw"
                />
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <p className="kicker">Our story</p>
            <h2 className="display display-md about-title">{about.title}</h2>
            <div className="about-body">
              {about.body.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {about.mission ? (
              <blockquote className="about-mission">
                &ldquo;{about.mission}&rdquo;
              </blockquote>
            ) : null}
            <div className="faq-intro__cta">
              <Link className="btn btn-accent" href="/book">
                Book a service
                <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
              <a className="btn btn-ghost" href={telLink(settings.phone)}>
                Call {settings.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="stats-band" aria-label="The workshop in numbers">
        <div className="shell">
          <div className="stats-grid">
            {settings.stats.map((stat, index) => (
              <Reveal key={`${stat.label}-${index}`} className="stat" delay={index * 70}>
                <p className="stat__value">{stat.value}</p>
                <p className="stat__label">{stat.label}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="standards-title">
        <div className="shell why-grid">
          <Reveal className="why-intro">
            <p className="kicker">What we stand for</p>
            <h2 id="standards-title" className="display display-md">
              The promises on every invoice.
            </h2>
            <p className="lead">
              We are independent, which means we answer to you. These are the rules the whole crew
              works to, every day.
            </p>
            <Link className="link-arrow" href="/contact">
              Come and see the workshop
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </Reveal>
          <div className="why-list">
            {settings.why.map((item, index) => (
              <Reveal key={`${item.title}-${index}`} className="why-item" delay={index * 80}>
                <span className="why-item__num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="why-item__title">{item.title}</h3>
                  <p className="why-item__body">{item.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
