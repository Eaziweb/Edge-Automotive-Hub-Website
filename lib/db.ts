import { MongoClient, type Db, type Document } from 'mongodb'
import crypto from 'node:crypto'
import {
  DEFAULT_FAQS,
  DEFAULT_REVIEWS,
  DEFAULT_SERVICES,
  DEFAULT_SETTINGS,
  DEFAULT_VEHICLES,
  SETTINGS_VERSION,
} from './defaults'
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
    db.collection('subscriber').createIndex({ email: 1 }, { name: 'subscriber_email_uidx', unique: true }),
    db.collection('subscriber').createIndex(
      { unsubscribeToken: 1 },
      { name: 'subscriber_token_uidx', unique: true, sparse: true },
    ),
    db.collection('newsletterCampaign').createIndex({ createdAt: -1 }, { name: 'campaign_createdAt_idx' }),
    db.collection('customerVehicle').createIndex({ userId: 1 }, { name: 'customerVehicle_userId_idx' }),
    db.collection('notification').createIndex({ userId: 1, createdAt: -1 }, { name: 'notification_userId_idx' }),
    db.collection('appointment').createIndex({ email: 1 }, { name: 'appointment_email_idx' }),
    db.collection('quote').createIndex({ email: 1 }, { name: 'quote_email_idx' }),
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
        seed: true,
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

  await migrateContent(db)
  await bootstrapSuperadmin(db)
}

// Brings installations seeded by earlier releases up to the current content.
// Runs once per database and only touches the seeded records, never admin-created ones.
async function migrateContent(db: Db) {
  const settingsCol = db.collection('settings')
  const doc = (await settingsCol.findOne({ _id: 'site' as never })) as Record<string, unknown> | null
  const version = Number(doc?.dataVersion ?? 0)
  if (version >= SETTINGS_VERSION) return

  const now = new Date().toISOString()
  const stored = (doc ?? {}) as Record<string, Record<string, unknown> | undefined>

  if (version < 3) {
    await migrateToV3(db, settingsCol, stored, now)
  }

  if (version < 4) {
    // New model photographs for the seeded vehicle list. Only records still
    // pointing at a bundled seed image are touched; admin uploads stay put.
    const vehicles = db.collection('vehicle')
    for (const vehicle of DEFAULT_VEHICLES) {
      const slug = slugify(`${vehicle.make} ${vehicle.model}`)
      await vehicles.updateOne(
        { slug, image: { $regex: '^/images/veh-' } },
        { $set: { image: vehicle.image, updatedAt: now } },
      )
    }
  }

  if (version < 5) {
    await migrateToV5(db, settingsCol, stored, now)
  }

  if (version < 6) {
    await migrateToV6(settingsCol, stored, now)
  }

  if (version < 7) {
    await migrateToV7(settingsCol, stored, now)
  }

  await settingsCol.updateOne(
    { _id: 'site' as never },
    { $set: { dataVersion: SETTINGS_VERSION, updatedAt: now } },
  )
}

async function migrateToV5(
  db: Db,
  settingsCol: ReturnType<Db['collection']>,
  stored: Record<string, Record<string, unknown> | undefined>,
  now: string,
) {
  const newsletter = (stored.newsletter ?? {}) as Partial<typeof DEFAULT_SETTINGS.newsletter>
  const booking = (stored.booking ?? {}) as Partial<typeof DEFAULT_SETTINGS.booking>
  await settingsCol.updateOne(
    { _id: 'site' as never },
    {
      $set: {
        newsletter: {
          ...DEFAULT_SETTINGS.newsletter,
          ...newsletter,
          perks:
            Array.isArray(newsletter.perks) && newsletter.perks.length > 0
              ? newsletter.perks
              : DEFAULT_SETTINGS.newsletter.perks,
        },
        booking: {
          ...DEFAULT_SETTINGS.booking,
          ...booking,
          popularTitle: booking.popularTitle || DEFAULT_SETTINGS.booking.popularTitle,
        },
        updatedAt: now,
      },
    },
  )

  // Older installations stored the bundled testimonials as if the admin had
  // written them. Flag them as samples so the first real review replaces them.
  const reviews = db.collection('review')
  for (const review of DEFAULT_REVIEWS) {
    await reviews.updateOne(
      { name: review.name, quote: review.quote, seed: { $exists: false } },
      { $set: { seed: true, updatedAt: now } },
    )
  }

  // Subscribers created before unsubscribe links existed still need a token.
  const subscribers = db.collection('subscriber')
  const missingTokens = await subscribers.find({ unsubscribeToken: { $exists: false } }).toArray()
  for (const subscriber of missingTokens) {
    await subscribers.updateOne(
      { _id: subscriber._id },
      { $set: { unsubscribeToken: crypto.randomBytes(16).toString('hex') } },
    )
  }
}

async function migrateToV7(
  settingsCol: ReturnType<Db['collection']>,
  stored: Record<string, Record<string, unknown> | undefined>,
  now: string,
) {
  // The hero job card became a certification seal. Untouched seed copy moves to
  // the seal text; admin-written copy is left alone.
  const hero = (stored.hero ?? {}) as Partial<typeof DEFAULT_SETTINGS.hero>
  const nextHero: Record<string, unknown> = {}
  if (hero.badgeTitle === 'Job card' || hero.badgeTitle === 'Our promise') {
    nextHero.badgeTitle = DEFAULT_SETTINGS.hero.badgeTitle
  }
  if (hero.badgeText === 'Every repair runs through the same four checks.') {
    nextHero.badgeText = DEFAULT_SETTINGS.hero.badgeText
  }
  if (Object.keys(nextHero).length === 0) return
  await settingsCol.updateOne(
    { _id: 'site' as never },
    { $set: { hero: { ...hero, ...nextHero }, updatedAt: now } },
  )
}

async function migrateToV6(
  settingsCol: ReturnType<Db['collection']>,
  stored: Record<string, Record<string, unknown> | undefined>,
  now: string,
) {
  // The hero side box used to hold the warranty badge. Only untouched seed copy
  // is swapped for the job-card defaults; admin-written text stays as it is.
  const hero = (stored.hero ?? {}) as Partial<typeof DEFAULT_SETTINGS.hero>
  const nextHero: Record<string, unknown> = {}
  if (hero.badgeTitle === 'Our promise') nextHero.badgeTitle = DEFAULT_SETTINGS.hero.badgeTitle
  if (hero.badgeText === '12-month / 12,000 km warranty on every repair, in writing.') {
    nextHero.badgeText = DEFAULT_SETTINGS.hero.badgeText
  }
  if (Object.keys(nextHero).length === 0) return
  await settingsCol.updateOne(
    { _id: 'site' as never },
    { $set: { hero: { ...hero, ...nextHero }, updatedAt: now } },
  )
}

async function migrateToV3(
  db: Db,
  settingsCol: ReturnType<Db['collection']>,
  stored: Record<string, Record<string, unknown> | undefined>,
  now: string,
) {
  await settingsCol.updateOne(
    { _id: 'site' as never },
    {
      $set: {
        phone: DEFAULT_SETTINGS.phone,
        email: DEFAULT_SETTINGS.email,
        address: DEFAULT_SETTINGS.address,
        mapQuery: DEFAULT_SETTINGS.mapQuery,
        whatsapp: DEFAULT_SETTINGS.whatsapp,
        whatsappMessage: DEFAULT_SETTINGS.whatsappMessage,
        emergencyPhone: DEFAULT_SETTINGS.emergencyPhone,
        emergencyNote: DEFAULT_SETTINGS.emergencyNote,
        hoursShort: DEFAULT_SETTINGS.hoursShort,
        hours: DEFAULT_SETTINGS.hours,
        tagline: DEFAULT_SETTINGS.tagline,
        announcement: DEFAULT_SETTINGS.announcement,
        hero: DEFAULT_SETTINGS.hero,
        marquee: DEFAULT_SETTINGS.marquee,
        stats: DEFAULT_SETTINGS.stats,
        why: DEFAULT_SETTINGS.why,
        steps: DEFAULT_SETTINGS.steps,
        about: DEFAULT_SETTINGS.about,
        seo: DEFAULT_SETTINGS.seo,
        booking: DEFAULT_SETTINGS.booking,
        emergency: {
          ...DEFAULT_SETTINGS.emergency,
          image: stored.emergency?.image ?? DEFAULT_SETTINGS.emergency.image,
        },
        quote: DEFAULT_SETTINGS.quote,
        logo: '/images/logo.svg',
        dataVersion: 3,
        updatedAt: now,
      },
    }
  )

  const services = db.collection('service')
  for (const seed of DEFAULT_SERVICES) {
    await services.updateOne(
      { slug: slugify(seed.title) },
      {
        $set: {
          title: seed.title,
          category: seed.category,
          group: seed.group,
          icon: seed.icon,
          summary: seed.summary,
          description: seed.description,
          startingPrice: seed.startingPrice,
          duration: seed.duration,
          highlights: seed.highlights,
          suitableFor: seed.suitableFor,
          popular: seed.popular,
          updatedAt: now,
        },
      },
    )
  }

  const vehicles = db.collection('vehicle')
  await vehicles.deleteMany({
    slug: { $in: ['toyota-camry', 'honda-cr-v', 'ford-ranger', 'tesla-model-3', 'volkswagen-golf', 'mercedes-benz-sprinter'] },
  })
  for (const vehicle of DEFAULT_VEHICLES) {
    const slug = slugify(`${vehicle.make} ${vehicle.model}`)
    await vehicles.updateOne(
      { slug },
      {
        $setOnInsert: {
          _id: crypto.randomUUID() as never,
          ...vehicle,
          slug,
          createdAt: now,
        },
        $set: { updatedAt: now },
      },
      { upsert: true },
    )
  }

  const reviews = db.collection('review')
  await reviews.deleteMany({ name: { $in: ['Maya R.', 'Daniel K.', 'Priya S.', 'Tom W.', 'Elena M.', 'Samuel O.'] } })
  for (const review of DEFAULT_REVIEWS) {
    await reviews.updateOne(
      { name: review.name, quote: review.quote },
      {
        $setOnInsert: {
          _id: crypto.randomUUID() as never,
          ...review,
          createdAt: now,
          updatedAt: now,
        },
      },
      { upsert: true },
    )
  }

  const faqs = db.collection('faq')
  for (const faq of DEFAULT_FAQS) {
    await faqs.updateOne({ question: faq.question }, { $set: { answer: faq.answer, updatedAt: now } })
  }
}

async function bootstrapSuperadmin(db: Db) {
  const users = db.collection<Document>('user')
  // Keep the workshop reachable whenever the database has no active superadmin:
  // seed one from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD, or promote that
  // address if it already exists as a customer account.
  const activeSuperadmins = await users.countDocuments({
    role: 'superadmin',
    active: { $ne: false },
  })
  if (activeSuperadmins > 0) return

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

  const now = new Date()
  const existing = await users.findOne({ email })
  if (existing) {
    await users.updateOne(
      { _id: existing._id },
      {
        $set: {
          role: 'superadmin',
          permissions: [...MODULE_KEYS],
          active: true,
          updatedAt: now,
        },
      },
    )
    await db.collection('session').deleteMany({ userId: String(existing._id) })
    console.log('[edge] Promoted existing account to superadmin:', email)
    return
  }

  const { auth } = await import('./auth')
  const ctx = await auth.$context
  const passwordHash = await ctx.password.hash(password)
  const id = crypto.randomUUID()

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
