import {
  Car,
  CircleDot,
  ClipboardCheck,
  Cog,
  Disc3,
  Gauge,
  Settings2,
  Snowflake,
  Thermometer,
  Truck,
  Wrench,
  type LucideProps,
} from 'lucide-react'

const ICONS = {
  diagnostics: Gauge,
  engine: Cog,
  transmission: Settings2,
  brakes: Disc3,
  climate: Snowflake,
  cooling: Thermometer,
  tyres: CircleDot,
  bodywork: Car,
  inspection: ClipboardCheck,
  emergency: Truck,
} as const

export type ServiceIconKey = keyof typeof ICONS

export const SERVICE_ICON_OPTIONS: { value: ServiceIconKey; label: string }[] = [
  { value: 'diagnostics', label: 'Diagnostics — gauge' },
  { value: 'engine', label: 'Engine — cog' },
  { value: 'transmission', label: 'Transmission — settings' },
  { value: 'brakes', label: 'Brakes — disc' },
  { value: 'climate', label: 'Climate — snowflake' },
  { value: 'cooling', label: 'Cooling — thermometer' },
  { value: 'tyres', label: 'Tyres — wheel' },
  { value: 'bodywork', label: 'Bodywork — car' },
  { value: 'inspection', label: 'Inspection — clipboard' },
  { value: 'emergency', label: 'Emergency — truck' },
]

export function ServiceIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[name as ServiceIconKey] ?? Wrench
  return <Icon aria-hidden="true" {...props} />
}
