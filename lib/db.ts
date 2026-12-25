import { MongoClient, type Db, type Document } from 'mongodb'
import crypto from 'node:crypto'
import { DEFAULT_FAQS, DEFAULT_REVIEWS, DEFAULT_SERVICES, DEFAULT_SETTINGS, DEFAULT_VEHICLES } from './defaults'
import { MODULE_KEYS } from './admin-modules'
import { slugify } from './format'

const globalForMongo = globalThis as unknown as {
  __edgeMongoClient?: MongoClient
  __edgeSeed?: Promise<void>
}

function resolveDbName(uri: string) {
  if (process.env.MONGODB_DB) return process.env.MONGODB_DB
  try {
    const parsed = new URL(uri)
    const name = parsed.pathname.replace(/^\//, '')
    if (name) return name
  } catch {
    // Fall through to the default database name.
  }
  return 'edge_automotive'
}

export function getClient(): MongoClient {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add your MongoDB connection string to the environment.')
  }
  if (!globalForMongo.__edgeMongoClient) {
    globalForMongo.__edgeMongoClient = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    })
  }
  return globalForMongo.__edgeMongoClient
}

export function getDb(): Db {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add your MongoDB connection string to the environment.')
  }
  return getClient().db(resolveDbName(uri))
}

export function ensureSeeded(): Promise<void> {
  if (!globalForMongo.__edgeSeed) {
    globalForMongo.__edgeSeed = runSeed().catch((error) => {
      globalForMongo.__edgeSeed = undefined
      throw error
    })
  }
  return globalForMongo.__edgeSeed
}

async function ensureIndexes(db: Db) {
  // Better Auth 1.7's MongoDB adapter sends an unsupported `timeoutMS` option
  // when it builds its own indexes on MongoDB 8.3. Creating the equivalent
  // indexes here keeps them in place; the adapter skips equivalent indexes.
  const tasks: Promise<unknown>[] = [
    db.collection('user').createIndex({ email: 1 }, { name: 'user_email_uidx', unique: true }),
    db.collection('session').createIndex({ userId: 1 }, { name: 'session_userId_idx' }),
    db.collection('session').createIndex({ token: 1 }, { name: 'session_token_uidx', unique: true }),
    db.collection('account').createIndex({ userId: 1 }, { name: 'account_userId_idx' }),
    db.collection('verification').createIndex({ identifier: 1 }, { name: 'verification_identifier_idx' }),
    db.collection('service').createIndex({ slug: 1 }, { unique: true }),
    db.collection('vehicle').createIndex({ slug: 1 }, { unique: true }),
    db.collection('appointment').createIndex({ code: 1 }, { unique: true }),
    db.collection('appointment').createIndex({ date: 1, time: 1 }),
    db.collection('quote').createIndex({ code: 1 }, { unique: true }),
    db.collection('emergency').createIndex({ code: 1 }, { unique: true }),
    db.collection('message').createIndex({ createdAt: -1 }),
  ]
  const results = await Promise.allSettled(tasks)
  for (const result of results) {
    if (result.status === 'rejected') {
      const reason = result.reason as { codeName?: string; message?: string }
      console.warn('[edge] Index setup note:', reason?.codeName || reason?.message || 'unknown error')
    }
  }
}

async function runSeed() {
  const db = getDb()
  await ensureIndexes(db)

  await db
    .collection('settings')
    .updateOne({ _id: 'site' as never }, { $setOnInsert: { ...DEFAULT_SETTINGS } }, { upsert: true })

  if ((await db.collection('service').countDocuments()) === 0) {
    const now = new Date().toISOString()
    await db.collection('service').insertMany(
      DEFAULT_SERVICES.map((service) => ({
        _id: crypto.randomUUID() as never,
        ...service,
        slug: slugify(service.title),
        createdAt: now,
        updatedAt: now,
      })),
    )
  }

  if ((await db.collection('vehicle').countDocuments()) === 0) {
    const now = new Date().toISOString()
    await db.collection('vehicle').insertMany(
      DEFAULT_VEHICLES.map((vehicle) => ({
        _id: crypto.randomUUID() as never,
        ...vehicle,
        slug: slugify(`${vehicle.make} ${vehicle.model}`),
        createdAt: now,
        updatedAt: now,
      })),
    )
  }

  if ((await db.collection('review').countDocuments()) === 0) {
    const now = new Date().toISOString()
    await db.collection('review').insertMany(
      DEFAULT_REVIEWS.map((review) => ({
        _id: crypto.randomUUID() as never,
        ...review,
        createdAt: now,
        updatedAt: now,
      })),
    )
  }

  if ((await db.collection('faq').countDocuments()) === 0) {
    const now = new Date().toISOString()
    await db.collection('faq').insertMany(
      DEFAULT_FAQS.map((faq) => ({
        _id: crypto.randomUUID() as never,
        ...faq,
        createdAt: now,
        updatedAt: now,
      })),
    )
  }

  await bootstrapSuperadmin(db)
}

async function bootstrapSuperadmin(db: Db) {
  const users = db.collection<Document>('user')
  if ((await users.countDocuments()) > 0) return

  const isProduction = process.env.NODE_ENV === 'production'
  const email = (process.env.SUPERADMIN_EMAIL || (isProduction ? '' : 'owner@edgeautomotivehub.com'))
    .trim()
    .toLowerCase()
  const password = process.env.SUPERADMIN_PASSWORD || (isProduction ? '' : 'Edge-Dev-Password-2026')
  const name = process.env.SUPERADMIN_NAME || 'Workshop Owner'

  if (!email || !password) {
    console.warn(
      '[edge] No superadmin exists yet. Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD to seed the first account.',
    )
    return
  }

  const { auth } = await import('./auth')
  const ctx = await auth.$context
  const passwordHash = await ctx.password.hash(password)
  const id = crypto.randomUUID()
  const now = new Date()

  await users.insertOne({
    _id: id as never,
    name,
    email,
    emailVerified: true,
    image: null,
    role: 'superadmin',
    permissions: [...MODULE_KEYS],
    active: true,
    createdAt: now,
    updatedAt: now,
  })
  await db.collection('account').insertOne({
    _id: crypto.randomUUID() as never,
    userId: id,
    accountId: id,
    providerId: 'credential',
    password: passwordHash,
    createdAt: now,
    updatedAt: now,
  })
  console.log('[edge] Seeded superadmin account:', email)
}
