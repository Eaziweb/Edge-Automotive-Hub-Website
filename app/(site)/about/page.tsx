import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { getSettings } from '@/lib/data'
import { telLink, whatsappLink } from '@/lib/format'
import { Reveal } from '@/components/site/Reveal'
import { PageHead } from '@/components/site/PageHead'
import { CtaBand } from '@/components/site/CtaBand'
import { StatsBand } from '@/components/site/StatsBand'
import { SplitHeading } from '@/components/site/SplitHeading'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'About the workshop',
  description:
    'Meet the crew, the equipment and the standard behind every diagnosis, repair and roadside call-out at Edge Automotive Hub in Lagos.',
}

export default async function AboutPage() {
  const settings = await getSettings()
  const { about } = settings

  return (
    <>
      <PageHead
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
        title={
          <>
            <span className="line">Built on</span>
            <span className="line">straight talk.</span>
          </>
        }
        lead={settings.tagline}
        art={{ src: '/images/art-about.webp', alt: 'Illustration of a mechanic shaking hands with a car owner in front of the workshop.' }}
      />

      <section className="section">
        <div className="shell about-grid">
          <Reveal variant="left">
            <div className="about-media">
              {about.image ? (
                <Image
                  src={about.image}
                  alt={`A technician working underneath a vehicle at ${settings.brandName}`}
                  fill
                  sizes="(max-width: 920px) 100vw, 46vw"
                />
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={100}>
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
              <a
                className="btn btn-ghost"
                href={whatsappLink(
                  settings.whatsapp,
                  `Hello ${settings.brandName}, I'd like to know more about the workshop and your warranty.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp us
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      <StatsBand stats={settings.stats} />

      <section className="section" aria-labelledby="standards-title">
        <div className="shell why-grid">
          <Reveal className="why-intro">
            <p className="eyebrow">The promises</p>
            <SplitHeading
              id="standards-title"
              className="display display-md"
              text="The promises on every invoice."
            />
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
                <h3 className="why-item__title">{item.title}</h3>
                <p className="why-item__body">{item.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBand settings={settings} />
    </>
  )
}
