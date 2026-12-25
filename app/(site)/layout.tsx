import type { Metadata } from 'next'
import { getServices, getSettings } from '@/lib/data'
import { clampText } from '@/lib/format'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { FloatingActions } from '@/components/site/FloatingActions'
import { getLang } from '@/lib/i18n-server'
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
  const [settings, services, lang] = await Promise.all([getSettings(), getServices(), getLang()])
  const navServices = services.map(({ slug, title }) => ({ slug, title }))

  return (
    <div className="site">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <SiteHeader settings={settings} lang={lang} />
      <div className="site-main">
        <main id="main">{children}</main>
      </div>
      <SiteFooter settings={settings} services={services} lang={lang} />
      <FloatingActions settings={settings} services={navServices} />
      <InstallPrompt />
      <ServiceWorkerRegister />
    </div>
  )
}
