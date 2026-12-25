import { Star } from 'lucide-react'

export function Stars({ rating, className = '' }: { rating: number; className?: string }) {
  const safe = Math.max(0, Math.min(5, Math.round(rating)))
  return (
    <span className={`stars ${className}`.trim()} role="img" aria-label={`${safe} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, index) => (
        <Star key={index} aria-hidden="true" />
      ))}
    </span>
  )
}
