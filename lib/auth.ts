import { betterAuth } from 'better-auth'
import { mongodbAdapter } from '@better-auth/mongo-adapter'
import { nextCookies } from 'better-auth/next-js'
import { APIError } from 'better-auth/api'
import { ObjectId } from 'mongodb'
import { getDb } from './db'

const env = process.env
const toUrl = (host?: string) => (host ? `https://${host}` : undefined)

const baseURL =
  env.BETTER_AUTH_URL ??
  toUrl(env.VERCEL_PROJECT_PRODUCTION_URL) ??
  toUrl(env.VERCEL_URL) ??
  env.V0_RUNTIME_URL

const originCandidates =
  env.NODE_ENV === 'development'
    ? [
        'http://localhost:3000',
        env.V0_RUNTIME_URL,
        env.V0_DEV_APP_URL,
        env.V0_BUILD_URL,
        env.V0_SANDBOX_URL,
      ]
    : [toUrl(env.VERCEL_URL), toUrl(env.VERCEL_PROJECT_PRODUCTION_URL)]

const trustedOrigins = [
  ...originCandidates,
  ...(env.BETTER_AUTH_TRUSTED_ORIGINS?.split(',') ?? []),
]
  .map((origin) => origin?.trim())
  .filter((origin): origin is string => Boolean(origin))

export const auth = betterAuth({
  database: mongodbAdapter(getDb()),
  baseURL,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    // Customers can create their own accounts. Staff accounts are only ever
    // created server-side by a superadmin (see app/admin/actions.ts).
    disableSignUp: false,
    minPasswordLength: 10,
    maxPasswordLength: 128,
  },
  user: {
    additionalFields: {
      role: { type: 'string', required: false, defaultValue: 'customer', input: false },
      permissions: { type: 'string[]', required: false, defaultValue: [], input: false },
      active: { type: 'boolean', required: false, defaultValue: true, input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 400, // 400 days (browser maximum), renewed on each visit
    updateAge: 60 * 60 * 24, // extend at most once a day
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => ({
          data: { ...user, role: 'customer', permissions: [], active: true },
        }),
      },
    },
    session: {
      create: {
        before: async (session) => {
          // The adapter may store ids as ObjectId or string, so match both.
          const ids: unknown[] = [session.userId]
          if (ObjectId.isValid(session.userId)) ids.push(new ObjectId(session.userId))
          const user = await getDb()
            .collection('user')
            .findOne({ _id: { $in: ids } as never })
          if (user && user.active === false) {
            throw APIError.from('FORBIDDEN', {
              code: 'ACCOUNT_SUSPENDED',
              message: 'This account has been suspended. Contact the superadmin.',
            })
          }
          return { data: session }
        },
      },
    },
  },
  ...(env.NODE_ENV === 'development'
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe.
          defaultCookieAttributes: { sameSite: 'none' as const, secure: true },
        },
      }
    : {}),
  plugins: [nextCookies()],
})
