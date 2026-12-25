import { PageHeadSkeleton, ServiceListSkeleton } from '@/components/site/Skeletons'

export default function ServicesLoading() {
  return (
    <>
      <PageHeadSkeleton />
      <section className="section">
        <div className="shell">
          <div className="sk-head" aria-hidden="true">
            <span className="sk" style={{ width: 150, height: 12 }} />
            <span className="sk" style={{ width: 'min(420px, 70vw)', height: 38 }} />
          </div>
          <ServiceListSkeleton rows={8} />
        </div>
      </section>
    </>
  )
}
