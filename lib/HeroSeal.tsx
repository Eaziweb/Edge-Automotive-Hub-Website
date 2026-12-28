import { BadgeCheck, FileCheck2, Gauge, ShieldCheck, Truck, Wrench } from 'lucide-react'
import { t, type LangCode } from '@/lib/i18n'

const SEAL_ICONS = [
  { Icon: Wrench, angle: 0 },
  { Icon: ShieldCheck, angle: 60 },
  { Icon: Gauge, angle: 120 },
  { Icon: FileCheck2, angle: 180 },
  { Icon: BadgeCheck, angle: 240 },
  { Icon: Truck, angle: 300 },
]

function joinPromises(parts: (string | null)[]) {
  return parts.filter(Boolean).join(' · ').toUpperCase()
}

export function HeroSeal({
  lang = 'en',
  rating,
  topLine,
  caption,
}: {
  lang?: LangCode
  rating?: string
  topLine?: string
  caption?: string
}) {
  const topText = t(lang, topLine || '12-month warranty · Fixed quote').toUpperCase()
  const bottomText = joinPromises([t(lang, 'Road tested'), rating ? t(lang, `Rated ${rating}/5`) : null])

  return (
    <div
      className="hero-seal"
      role="img"
      aria-label={t(lang, 'Certified workshop seal — 12-month warranty, road tested and fixed quote')}
    >
      <svg className="hero-seal__ring" viewBox="0 0 320 320" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="hero-seal-disc" cx="50%" cy="34%" r="78%">
            <stop offset="0%" stopColor="#30460b" stopOpacity="0.95" />
            <stop offset="62%" stopColor="#191b15" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#0e0f0c" stopOpacity="0.95" />
          </radialGradient>
          <path
            id="hero-seal-top"
            d="M 65.3 134.6 A 98 98 0 0 1 254.7 134.6"
          />
          <path
            id="hero-seal-bottom"
            d="M 57.6 187.4 A 106 106 0 0 0 262.4 187.4"
          />
        </defs>

        <circle className="hero-seal__track" cx="160" cy="160" r="136" />
        <circle cx="160" cy="160" r="84" fill="url(#hero-seal-disc)" />
        <circle className="hero-seal__disc-line" cx="160" cy="160" r="84" />
        <circle className="hero-seal__disc-line hero-seal__disc-line--inner" cx="160" cy="160" r="77" />

        <text className="hero-seal__ringtext" textAnchor="middle">
          <textPath href="#hero-seal-top" startOffset="50%">
            {topText}
          </textPath>
        </text>
        <text className="hero-seal__ringtext" textAnchor="middle">
          <textPath href="#hero-seal-bottom" startOffset="50%">
            {bottomText}
          </textPath>
        </text>
      </svg>

      {SEAL_ICONS.map(({ Icon, angle }) => (
        <span
          key={angle}
          className="hero-seal__node"
          style={{ '--a': `${angle}deg` } as React.CSSProperties}
          aria-hidden="true"
        >
          <Icon strokeWidth={1.5} />
        </span>
      ))}

      <div className="hero-seal__core" aria-hidden="true">
        <ShieldCheck className="hero-seal__badge" strokeWidth={1.5} />
        <strong className="hero-seal__word">{t(lang, 'Certified')}</strong>
        <span className="hero-seal__rule" />
        <span className="hero-seal__sub">{t(lang, caption || 'Workshop')}</span>
      </div>
    </div>
  )
}
