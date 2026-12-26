import { Stars } from './Stars'
import type { Review } from '@/lib/types'

export function ReviewsRail({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null

  return (
    <div className="shell">
      <div className="reviews-grid">
        {reviews.slice(0, 6).map((review) => (
          <figure className="review-card" key={review.id}>
            <div className="review-card__top">
              <Stars rating={review.rating} />
              {review.service ? <span className="review-card__service">{review.service}</span> : null}
            </div>
            <blockquote className="review-card__quote">
              <p>&ldquo;{review.quote}&rdquo;</p>
            </blockquote>
            <figcaption className="review-card__foot">
              <span className="review-card__name">{review.name}</span>
              <span className="review-card__meta">
                {review.vehicle ? `${review.vehicle} · ` : ''}
                Verified customer
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
