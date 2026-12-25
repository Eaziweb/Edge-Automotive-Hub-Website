import { PageHeadSkeleton, VehiclesSkeleton } from '@/components/site/Skeletons'

export default function VehiclesLoading() {
  return (
    <>
      <PageHeadSkeleton />
      <section className="section">
        <div className="shell">
          <div className="sk-head" aria-hidden="true">
            <span className="sk" style={{ width: 130, height: 12 }} />
            <span className="sk" style={{ width: 'min(400px, 70vw)', height: 38 }} />
          </div>
          <VehiclesSkeleton cards={6} />
        </div>
      </section>
    </>
  )
}
