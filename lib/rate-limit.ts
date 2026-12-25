interface Bucket {
  count: number
  reset: number
}

const globalForLimits = globalThis as unknown as { __edgeRateBuckets?: Map<string, Bucket> }

function buckets() {
  if (!globalForLimits.__edgeRateBuckets) {
    globalForLimits.__edgeRateBuckets = new Map<string, Bucket>()
  }
  return globalForLimits.__edgeRateBuckets
}

export function rateLimit(key: string, limit = 8, windowMs = 10 * 60 * 1000) {
  const store = buckets()
  const now = Date.now()
  const entry = store.get(key)

  if (!entry || entry.reset < now) {
    store.set(key, { count: 1, reset: now + windowMs })
    return { ok: true, remaining: limit - 1 }
  }

  entry.count += 1

  if (store.size > 4000) {
    for (const [bucketKey, bucket] of store) {
      if (bucket.reset < now) store.delete(bucketKey)
    }
  }

  return { ok: entry.count <= limit, remaining: Math.max(0, limit - entry.count) }
}
