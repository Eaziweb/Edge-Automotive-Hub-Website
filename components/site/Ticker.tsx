import { Fragment, type CSSProperties } from 'react'

export function Ticker({ items, duration = 48 }: { items: string[]; duration?: number }) {
  if (!items.length) return null

  const group = (hidden: boolean) => (
    <div className="marquee__group ticker__item" aria-hidden={hidden || undefined}>
      {items.map((item, index) => (
        <Fragment key={`${item}-${index}`}>
          <span>{item}</span>
          <span className="ticker__sep" aria-hidden="true" />
        </Fragment>
      ))}
    </div>
  )

  return (
    <div className="ticker on-ink">
      <div
        className="marquee"
        style={{ '--marquee-duration': `${duration}s`, '--marquee-gap': '1.6rem' } as CSSProperties}
      >
        <div className="marquee__track">
          {group(false)}
          {group(true)}
        </div>
      </div>
    </div>
  )
}
