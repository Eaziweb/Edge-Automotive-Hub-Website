export function PageHeadSkeleton() {
  return (
    <div className="page-head" aria-hidden="true">
      <div className="shell sk-head">
        <span className="sk" style={{ width: 160, height: 12 }} />
        <span className="sk" style={{ width: 'min(520px, 78vw)', height: 'clamp(42px, 6vw, 64px)' }} />
        <span className="sk" style={{ width: 'min(360px, 60vw)', height: 'clamp(34px, 5vw, 54px)' }} />
        <span className="sk" style={{ width: 'min(540px, 90vw)', height: 16 }} />
      </div>
    </div>
  )
}

export function ServiceListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="sk-index" aria-hidden="true">
      {Array.from({ length: rows }).map((_, index) => (
        <div className="sk-index__row" key={index}>
          <span className="sk" style={{ width: 42, height: 42, borderRadius: '50%' }} />
          <div style={{ display: 'grid', gap: 8 }}>
            <span className="sk" style={{ width: `${52 + ((index * 13) % 30)}%`, height: 22 }} />
            <span className="sk" style={{ width: `${72 + ((index * 7) % 20)}%`, height: 14 }} />
          </div>
          <span className="sk" style={{ width: 84, height: 16, justifySelf: 'end' }} />
        </div>
      ))}
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="shell" style={{ paddingBlock: 40 }} aria-hidden="true">
      <div className="detail-grid">
        <div style={{ display: 'grid', gap: 16 }}>
          <span className="sk" style={{ width: 180, height: 12 }} />
          <span className="sk" style={{ width: '82%', height: 'clamp(40px, 6vw, 64px)' }} />
          <span className="sk" style={{ width: '92%', height: 16 }} />
          <span className="sk" style={{ width: '68%', height: 16 }} />
          <span className="sk" style={{ width: '100%', height: 'clamp(180px, 34vw, 360px)', marginTop: 14 }} />
          <span className="sk" style={{ width: '94%', height: 14 }} />
          <span className="sk" style={{ width: '88%', height: 14 }} />
        </div>
        <div style={{ display: 'grid', gap: 12, alignContent: 'start' }}>
          <span className="sk" style={{ width: '100%', height: 220 }} />
          <span className="sk" style={{ width: '100%', height: 46 }} />
          <span className="sk" style={{ width: '100%', height: 46 }} />
        </div>
      </div>
    </div>
  )
}

export function VehiclesSkeleton({ cards = 6 }: { cards?: number }) {
  return (
    <div className="veh-grid" aria-hidden="true">
      {Array.from({ length: cards }).map((_, index) => (
        <div key={index} style={{ display: 'grid', gap: 10 }}>
          <span className="sk" style={{ width: '100%', aspectRatio: '16 / 10' }} />
          <span className="sk" style={{ width: '38%', height: 12 }} />
          <span className="sk" style={{ width: '64%', height: 20 }} />
          <span className="sk" style={{ width: '80%', height: 13 }} />
        </div>
      ))}
    </div>
  )
}

export function FormSkeleton() {
  return (
    <div className="form-layout" aria-hidden="true">
      <div className="form-card" style={{ display: 'grid', gap: 16 }}>
        <span className="sk" style={{ width: '46%', height: 24 }} />
        <div className="form-grid">
          <span className="sk" style={{ width: '100%', height: 46 }} />
          <span className="sk" style={{ width: '100%', height: 46 }} />
          <span className="sk" style={{ width: '100%', height: 46 }} />
          <span className="sk" style={{ width: '100%', height: 46 }} />
          <span className="sk" style={{ width: '100%', height: 110 }} />
        </div>
        <span className="sk" style={{ width: 190, height: 46 }} />
      </div>
      <div style={{ display: 'grid', gap: 14, alignContent: 'start' }}>
        <span className="sk" style={{ width: '100%', height: 140 }} />
        <span className="sk" style={{ width: '100%', height: 110 }} />
      </div>
    </div>
  )
}
