import type { CSSProperties } from 'react'
import { Stars } from './Stars'
import { initials } from '@/lib/format'
import type { Review } from '@/lib/types'

export function ReviewsRail({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null

  const duration = Math.max(44, reviews.length * 8)

  const group = (hidden: boolean) => (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {reviews.map((review) => (
        <figure className="review-card" key={`${hidden ? 'b' : 'a'}-${review.id}`}>
          <div className="review-card__top">
            <Stars rating={review.rating} />
            {review.service ? <span className="review-card__service">{review.service}</span> : null}
          </div>
          <blockquote className="review-card__quote">
            <p>&ldquo;{review.quote}&rdquo;</p>
          </blockquote>
          <figcaption className="review-card__foot">
            <span className="review-card__avatar" aria-hidden="true">
              {initials(review.name)}
            </span>
            <span>
              <span className="review-card__name">{review.name}</span>
              <span className="review-card__meta">
                {review.vehicle ? `${review.vehicle} · ` : ''}
                Verified customer
              </span>
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  )

  return (
    <div
      className="marquee marquee--reviews"
      style={{ '--marquee-duration': `${duration}s`, '--marquee-gap': '18px' } as CSSProperties}
    >
      <div className="marquee__track">
        {group(false)}
        {group(true)}
      </div>
    </div>
  )
}
