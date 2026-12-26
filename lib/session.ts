import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { auth } from './auth'
import { isAdminModule } from './admin-modules'
import type { AdminModule, Role } from './types'

export interface SessionUser {
  id: string
  name: string
  email: string
  role: Role
  permissions: AdminModule[]
  active: boolean
}

export interface AccountUser {
  id: string
  name: string
  email: string
  role: Role
}

// Server components cannot write cookies, so do not refresh the session here.
// SessionKeepAlive refreshes it through the API route, which can.
async function readSession() {
  return auth.api.getSession({ headers: await headers(), query: { disableRefresh: true } })
}

// Throws if the database is unreachable, so an outage is not mistaken for a sign-out.
async function readStaff(): Promise<SessionUser | null> {
  const session = await readSession()
  if (!session?.user) return null
  const user = session.user as typeof session.user & {
    role?: string
    permissions?: unknown
    active?: boolean
  }
  if (user.role !== 'superadmin' && user.role !== 'admin') return null
  if (user.active === false) return null
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    permissions: Array.isArray(user.permissions) ? user.permissions.filter(isAdminModule) : [],
    active: true,
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    return await readStaff()
  } catch (error) {
    console.error('[edge] Unable to read session:', error)
    return null
  }
}

export async function getAccountUser(): Promise<AccountUser | null> {
  try {
    const session = await readSession()
    if (!session?.user) return null
    const user = session.user as typeof session.user & { role?: string; active?: boolean }
    if (user.active === false) return null
    const role: Role = user.role === 'superadmin' || user.role === 'admin' ? user.role : 'customer'
    return { id: user.id, name: user.name, email: user.email, role }
  } catch {
    return null
  }
}

export function canAccess(user: SessionUser, module: AdminModule) {
  return user.role === 'superadmin' || user.permissions.includes(module)
}

export async function requireUser(module?: AdminModule): Promise<SessionUser> {
  const user = await readStaff()
  if (!user) redirect('/admin/login')
  if (module && !canAccess(user, module)) redirect(`/admin?denied=${module}`)
  return user
}

export async function requireSuperadmin(): Promise<SessionUser> {
  const user = await readStaff()
  if (!user) redirect('/admin/login')
  if (user.role !== 'superadmin') redirect('/admin?denied=superadmin')
  return user
}
