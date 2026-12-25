'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Plus, Trash2, UserCheck } from 'lucide-react'
import { createAdmin, deleteAdmin, updateAdmin } from '@/app/admin/actions'
import { AdminPageHead, Drawer } from '@/components/admin/ui'
import { ADMIN_MODULES, MODULE_KEYS, moduleInfo, type AdminModule } from '@/lib/admin-modules'
import { formatDate, initials } from '@/lib/format'
import type { AdminUser, Role } from '@/lib/types'

interface TeamForm {
  id?: string
  name: string
  email: string
  password: string
  role: Role
  permissions: AdminModule[]
  active: boolean
}

const EMPTY_FORM: TeamForm = {
  name: '',
  email: '',
  password: '',
  role: 'admin',
  permissions: [...MODULE_KEYS],
  active: true,
}

export function TeamManager({
  admins,
  currentUserId,
}: {
  admins: AdminUser[]
  currentUserId: string
}) {
  const router = useRouter()
  const [items, setItems] = useState(admins)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<TeamForm>(EMPTY_FORM)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  useEffect(() => {
    setItems(admins)
  }, [admins])

  const close = useCallback(() => setOpen(false), [])

  function update<K extends keyof TeamForm>(key: K, value: TeamForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
  }

  function startCreate() {
    setForm({ ...EMPTY_FORM, permissions: [...MODULE_KEYS] })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  function startEdit(admin: AdminUser) {
    setForm({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      password: '',
      role: admin.role,
      permissions: admin.role === 'superadmin' ? [...MODULE_KEYS] : admin.permissions,
      active: admin.active,
    })
    setErrors({})
    setFormError('')
    setOpen(true)
  }

  function togglePermission(key: AdminModule, checked: boolean) {
    setForm((previous) => ({
      ...previous,
      permissions: checked
        ? Array.from(new Set([...previous.permissions, key]))
        : previous.permissions.filter((item) => item !== key),
    }))
  }

  async function save() {
    if (saving) return
    setSaving(true)
    setFormError('')
    setErrors({})

    const result = form.id
      ? await updateAdmin({
          id: form.id,
          name: form.name,
          role: form.role,
          permissions: form.permissions,
          active: form.active,
          password: form.password,
        })
      : await createAdmin({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          permissions: form.permissions,
          active: form.active,
        })

    setSaving(false)
    if (!result.ok) {
      setErrors(result.fields ?? {})
      setFormError(result.error)
      return
    }
    setOpen(false)
    router.refresh()
  }

  async function remove(admin: AdminUser) {
    if (busyId) return
    if (!window.confirm(`Delete ${admin.name}'s admin account? They will be signed out everywhere.`)) return
    setBusyId(admin.id)
    const result = await deleteAdmin(admin.id)
    setBusyId(null)
    if (!result.ok) {
      window.alert(result.error)
      return
    }
    setItems((previous) => previous.filter((entry) => entry.id !== admin.id))
    router.refresh()
  }

  const superadminSelected = form.role === 'superadmin'

  return (
    <>
      <AdminPageHead
        title="Team & access"
        subtitle="Create admin accounts, choose exactly which admin pages each person can open, reset passwords and suspend access. Only superadmins can see this page."
      >
        <button type="button" className="btn btn-accent btn-sm" onClick={startCreate}>
          <Plus size={15} aria-hidden="true" />
          Create admin account
        </button>
      </AdminPageHead>

      <p className="adm-banner adm-banner--note">
        <UserCheck size={17} aria-hidden="true" style={{ flex: 'none', marginTop: 1 }} />
        <span>
          Superadmins can open every admin page including this one. Admins only see the pages ticked
          for them — the sidebar hides everything else and every action re-checks access on the
          server.
        </span>
      </p>

      <div className="adm-toolbar">
        <p className="adm-sub" style={{ marginTop: 0 }}>
          {items.length} account{items.length === 1 ? '' : 's'} ·{' '}
          {items.filter((item) => item.role === 'superadmin').length} superadmin
          {items.filter((item) => item.role === 'superadmin').length === 1 ? '' : 's'} ·{' '}
          {items.filter((item) => item.active).length} active
        </p>
      </div>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Account</th>
              <th>Role</th>
              <th>Admin pages</th>
              <th>Status</th>
              <th>Added</th>
              <th className="adm-table__right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((admin) => (
              <tr key={admin.id}>
                <td>
                  <div className="adm-row">
                    <span className="adm-avatar" aria-hidden="true">
                      {initials(admin.name)}
                    </span>
                    <div>
                      <p className="adm-table__main">
                        {admin.name}
                        {admin.id === currentUserId ? (
                          <span className="adm-table__sub" style={{ display: 'inline', marginLeft: 8 }}>
                            (you)
                          </span>
                        ) : null}
                      </p>
                      <p className="adm-table__sub">{admin.email}</p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className={`pill ${admin.role === 'superadmin' ? 'pill--confirmed' : 'pill--completed'}`}>
                    {admin.role}
                  </span>
                </td>
                <td>
                  {admin.role === 'superadmin' ? (
                    <p className="adm-table__main">Every page</p>
                  ) : admin.permissions.length === 0 ? (
                    <p className="adm-table__sub">No pages assigned</p>
                  ) : (
                    <p className="adm-table__sub" style={{ marginTop: 0, maxWidth: '34ch' }}>
                      {admin.permissions.map((key) => moduleInfo(key).label).join(', ')}
                    </p>
                  )}
                </td>
                <td>
                  <span className={`pill ${admin.active ? 'pill--completed' : 'pill--cancelled'}`}>
                    {admin.active ? 'active' : 'suspended'}
                  </span>
                </td>
                <td className="adm-nowrap">{formatDate(admin.createdAt)}</td>
                <td className="adm-table__right">
                  <div className="adm-actions">
                    <button
                      type="button"
                      className="adm-iconbtn"
                      aria-label={`Edit ${admin.name}`}
                      onClick={() => startEdit(admin)}
                    >
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="adm-iconbtn adm-iconbtn--danger"
                      aria-label={`Delete ${admin.name}`}
                      onClick={() => remove(admin)}
                      disabled={busyId === admin.id || admin.id === currentUserId}
                      title={admin.id === currentUserId ? 'You cannot delete your own account' : undefined}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        open={open}
        onClose={close}
        kicker={form.id ? 'Edit admin account' : 'New admin account'}
        title={form.id ? form.name || 'Edit admin' : 'Create an admin account'}
        footer={
          <>
            <button type="button" className="btn btn-ghost btn-sm" onClick={close}>
              Cancel
            </button>
            <div className="adm-drawer__foot-group">
              <button
                type="button"
                className="btn btn-accent btn-sm"
                aria-busy={saving}
                disabled={saving}
                onClick={save}
              >
                {saving ? 'Saving…' : form.id ? 'Save account' : 'Create account'}
              </button>
            </div>
          </>
        }
      >
        <div className="adm-form">
          {formError ? (
            <p className="form-alert" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="team-name">Full name</label>
              <input
                id="team-name"
                className="input"
                value={form.name}
                autoComplete="off"
                aria-invalid={Boolean(errors.name)}
                onChange={(event) => update('name', event.target.value)}
              />
              {errors.name ? <p className="field-error">{errors.name}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="team-email">Email address</label>
              <input
                id="team-email"
                className="input"
                type="email"
                value={form.email}
                autoComplete="off"
                disabled={Boolean(form.id)}
                aria-invalid={Boolean(errors.email)}
                onChange={(event) => update('email', event.target.value)}
              />
              {form.id ? (
                <p className="field-hint">Emails cannot be changed after creation.</p>
              ) : null}
              {errors.email ? <p className="field-error">{errors.email}</p> : null}
            </div>
          </div>

          <div className="adm-grid2">
            <div className="field">
              <label htmlFor="team-password">
                {form.id ? 'Reset password' : 'Temporary password'}
                {form.id ? <span className="field-hint"> (optional)</span> : null}
              </label>
              <input
                id="team-password"
                className="input"
                type="password"
                value={form.password}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                placeholder={form.id ? 'Leave blank to keep current' : 'At least 10 characters'}
                onChange={(event) => update('password', event.target.value)}
              />
              <p className="field-hint">
                {form.id
                  ? 'Setting a new password signs this admin out of every device.'
                  : 'Share it securely — the admin can sign in straight away.'}
              </p>
              {errors.password ? <p className="field-error">{errors.password}</p> : null}
            </div>
            <div className="field">
              <label htmlFor="team-role">Role</label>
              <select
                id="team-role"
                className="select"
                value={form.role}
                onChange={(event) => {
                  const role = event.target.value as Role
                  setForm((previous) => ({
                    ...previous,
                    role,
                    permissions: role === 'superadmin' ? [...MODULE_KEYS] : previous.permissions,
                  }))
                }}
              >
                <option value="admin">Admin — only the pages you assign</option>
                <option value="superadmin">Superadmin — every page plus team access</option>
              </select>
              <p className="field-hint">Only superadmins can create, edit or remove admin accounts.</p>
            </div>
          </div>

          <div className="field">
            <span className="field-label">Admin pages this account can open</span>
            {superadminSelected ? (
              <p className="form-note">
                Superadmins can open every admin page, including Team &amp; access. Switch the role to
                Admin to pick individual pages.
              </p>
            ) : (
              <>
                <div className="adm-module-grid" role="group" aria-label="Admin pages">
                  {ADMIN_MODULES.map((module) => {
                    const checked = form.permissions.includes(module.key)
                    return (
                      <label className="adm-module" key={module.key}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(event) => togglePermission(module.key, event.target.checked)}
                        />
                        <span>
                          <strong>{module.label}</strong>
                          <span>{module.blurb}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>
                <p className="field-hint">
                  The dashboard is always visible. Unticked pages are hidden from the sidebar and
                  blocked on the server.
                </p>
                {form.permissions.length === 0 ? (
                  <p className="form-note">
                    No pages are ticked — this admin will only be able to see the overview and will be
                    told to contact you.
                  </p>
                ) : null}
              </>
            )}
          </div>

          <label className="adm-check" htmlFor="team-active">
            <input
              id="team-active"
              type="checkbox"
              checked={form.active}
              onChange={(event) => update('active', event.target.checked)}
            />
            Account is active (unticks sign the admin out everywhere immediately)
          </label>
        </div>
      </Drawer>
    </>
  )
}
