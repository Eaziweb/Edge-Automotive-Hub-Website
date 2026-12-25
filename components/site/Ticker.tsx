import { iconForTitle } from '@/lib/services'
import { ServiceIcon } from './ServiceIcon'

export function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null

  const loop = [...items, ...items]

  return (
    <div className="ticker" role="marquee" aria-label="What we do">
      <div className="ticker__track">
        {loop.map((item, index) => {
          const emergency = /emergency|recovery|24\/7/i.test(item)
          return (
            <span
              key={`${item}-${index}`}
              className={`ticker__item${emergency ? ' is-emergency' : ''}`}
              aria-hidden={index >= items.length ? 'true' : undefined}
            >
              <span className="ticker__icon" aria-hidden="true">
                <ServiceIcon name={iconForTitle(item)} />
              </span>
              {item}
              <span className="ticker__sep" aria-hidden="true" />
            </span>
          )
        })}
      </div>
    </div>
  )
}
