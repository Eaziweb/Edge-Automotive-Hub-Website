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

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null
    const user = session.user as typeof session.user & {
      role?: string
      permissions?: unknown
      active?: boolean
    }
    if (user.role !== 'superadmin' && user.role !== 'admin') return null
    if (user.active === false) return null
    const permissions = Array.isArray(user.permissions)
      ? user.permissions.filter(isAdminModule)
      : []
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      permissions,
      active: true,
    }
  } catch (error) {
    console.error('[edge] Unable to read session:', error)
    return null
  }
}

export interface AccountUser {
  id: string
  name: string
  email: string
  role: Role
}

// Any signed-in account (customers included). Admin-only pages must keep using
// getCurrentUser/requireUser so customer sessions never reach the admin area.
export async function getAccountUser(): Promise<AccountUser | null> {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    if (!session?.user) return null
    const user = session.user as typeof session.user & { role?: string; active?: boolean }
    if (user.active === false) return null
    const role: Role =
      user.role === 'superadmin' || user.role === 'admin' ? user.role : 'customer'
    return { id: user.id, name: user.name, email: user.email, role }
  } catch {
    return null
  }
}

export function canAccess(user: SessionUser, module: AdminModule) {
  return user.role === 'superadmin' || user.permissions.includes(module)
}

export async function requireUser(module?: AdminModule): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')
  if (module && !canAccess(user, module)) redirect(`/admin?denied=${module}`)
  return user
}

export async function requireSuperadmin(): Promise<SessionUser> {
  const user = await getCurrentUser()
  if (!user) redirect('/admin/login')
  if (user.role !== 'superadmin') redirect('/admin?denied=superadmin')
  return user
}
