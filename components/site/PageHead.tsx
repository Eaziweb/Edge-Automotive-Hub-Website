import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

export interface PageCrumb {
  label: string
  href?: string
}

export interface PageHeadProps {
  crumbs: PageCrumb[]
  title: ReactNode
  lead?: ReactNode
  art?: { src: string; alt: string }
  tone?: 'emergency'
  children?: ReactNode
}

export function PageHead({ crumbs, title, lead, art, tone, children }: PageHeadProps) {
  return (
    <div className={`page-head${tone ? ` page-head--${tone} on-ink` : ''}${art ? ' page-head--art' : ''}`}>
      <div className="shell">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            {crumbs.map((crumb) => (
              <li key={crumb.label} aria-current={crumb.href ? undefined : 'page'}>
                {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : crumb.label}
              </li>
            ))}
          </ol>
        </nav>
        <div className="page-head__row">
          <div className="page-head__copy">
            <h1 className="page-head__title display display-xl">{title}</h1>
            {lead ? <p className="lead page-head__sub">{lead}</p> : null}
          </div>
          {art ? (
            <div className="page-head__art">
              <Image src={art.src} alt={art.alt} width={560} height={560} sizes="(max-width: 760px) 112px, 248px" />
            </div>
          ) : null}
        </div>
        {children ? <div className="page-head__aside">{children}</div> : null}
      </div>
    </div>
  )
}
