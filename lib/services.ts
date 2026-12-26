import type { Service, ServiceGroup } from './types'

export const SERVICE_GROUPS: { key: ServiceGroup; label: string; hint: string }[] = [
  { key: 'Diagnostics', label: 'Diagnostics', hint: 'Fault codes, wiring, sensors and electrical' },
  { key: 'Repairs', label: 'Repairs', hint: 'Engine, gearbox, brakes, cooling and bodywork' },
  { key: 'Maintenance', label: 'Maintenance', hint: 'Servicing, tyres, inspections and AC' },
  { key: 'Emergency', label: 'Emergency', hint: '24/7 roadside help and recovery' },
]

export const SERVICE_GROUP_KEYS: ServiceGroup[] = SERVICE_GROUPS.map((group) => group.key)

const ICON_GROUPS: Record<string, ServiceGroup> = {
  diagnostics: 'Diagnostics',
  engine: 'Repairs',
  transmission: 'Repairs',
  brakes: 'Repairs',
  climate: 'Maintenance',
  cooling: 'Repairs',
  tyres: 'Maintenance',
  bodywork: 'Repairs',
  inspection: 'Maintenance',
  emergency: 'Emergency',
}

const CATEGORY_GROUPS: [RegExp, ServiceGroup][] = [
  [/emergency|recovery|roadside|towing/i, 'Emergency'],
  [/diagnostic|electrical|fault/i, 'Diagnostics'],
  [/inspection|maintenance|servic|tyre|wheel|ac\b|climate/i, 'Maintenance'],
  [/engine|transmission|drivetrain|brake|suspension|cooling|fuel|exhaust|body|accident|clutch|gearbox/i, 'Repairs'],
]

export function resolveGroup(service: Pick<Service, 'group' | 'icon' | 'category'>): ServiceGroup {
  if (service.group && SERVICE_GROUP_KEYS.includes(service.group)) return service.group
  const fromIcon = ICON_GROUPS[service.icon]
  if (fromIcon) return fromIcon
  for (const [pattern, group] of CATEGORY_GROUPS) {
    if (pattern.test(service.category || '')) return group
  }
  return 'Repairs'
}

const TITLE_ICONS: [RegExp, string][] = [
  [/emergency|recovery|roadside|tow/i, 'emergency'],
  [/diagnostic|electrical|fault|sensor/i, 'diagnostics'],
  [/engine|timing|head gasket|rebuild/i, 'engine'],
  [/transmission|drivetrain|gearbox|clutch|differential/i, 'transmission'],
  [/brake|suspension|shock|spring/i, 'brakes'],
  [/ac\b|climate|air.?con/i, 'climate'],
  [/cooling|fuel|exhaust|radiator|injector/i, 'cooling'],
  [/tyre|tire|wheel|alignment|balanc/i, 'tyres'],
  [/body|accident|paint|dent|panel/i, 'bodywork'],
  [/inspection|maintenance|servic/i, 'inspection'],
]

export function iconForTitle(title: string) {
  for (const [pattern, icon] of TITLE_ICONS) {
    if (pattern.test(title)) return icon
  }
  return 'diagnostics'
}

export function priceLabel(service: Pick<Service, 'startingPrice'>) {
  return service.startingPrice?.trim() || 'On assessment'
}

export function isAssessment(service: Pick<Service, 'startingPrice'>) {
  return /assessment/i.test(service.startingPrice || '') || !service.startingPrice?.trim()
}
