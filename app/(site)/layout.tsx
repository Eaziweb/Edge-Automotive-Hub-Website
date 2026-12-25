import type { Metadata } from 'next'
import { getServices, getSettings } from '@/lib/data'
import { clampText } from '@/lib/format'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { FloatingActions } from '@/components/site/FloatingActions'
import { InstallPrompt } from '@/components/pwa/InstallPrompt'
import { ServiceWorkerRegister } from '@/components/pwa/ServiceWorkerRegister'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await getSettings()
    return {
      title: { absolute: settings.seo.title || settings.brandName },
      description: clampText(settings.seo.description, 300),
      openGraph: {
        title: settings.seo.title,
        description: clampText(settings.seo.description, 300),
        siteName: settings.brandName,
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: settings.seo.title,
        description: clampText(settings.seo.description, 300),
      },
    }
  } catch {
    return {}
  }
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()])

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader settings={settings} />
      <div className="site-main">
        <div className="site-rails" aria-hidden="true" />
        <main id="main">{children}</main>
      </div>
      <SiteFooter settings={settings} services={services} />
      <FloatingActions settings={settings} />
      <InstallPrompt />
      <ServiceWorkerRegister />
    </div>
  )
}
