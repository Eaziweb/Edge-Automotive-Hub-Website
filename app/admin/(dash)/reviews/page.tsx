import type { Metadata } from 'next'
import { requireUser } from '@/lib/session'
import { getReviews } from '@/lib/data'
import { ReviewsManager } from '@/components/admin/managers/ReviewsManager'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = { title: 'Reviews' }

export default async function AdminReviewsPage() {
  await requireUser('reviews')
  const reviews = await getReviews({ all: true })
  return <ReviewsManager initial={reviews} />
}
