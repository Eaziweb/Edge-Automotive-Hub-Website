import { FormSkeleton, PageHeadSkeleton } from '@/components/site/Skeletons'

export default function BookLoading() {
  return (
    <>
      <PageHeadSkeleton />
      <section className="section">
        <div className="shell">
          <FormSkeleton />
        </div>
      </section>
    </>
  )
}
