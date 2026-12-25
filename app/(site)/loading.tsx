export default function SiteLoading() {
  return (
    <>
      <section className="hero" aria-hidden="true">
        <div className="shell hero__grid">
          <div className="hero__copy" style={{ display: 'grid', gap: 18 }}>
            <span className="sk" style={{ width: 160, height: 12 }} />
            <span className="sk" style={{ width: 'min(460px, 82vw)', height: 'clamp(46px, 7vw, 84px)' }} />
            <span className="sk" style={{ width: 'min(520px, 88vw)', height: 'clamp(50px, 8vw, 92px)' }} />
            <span className="sk" style={{ width: 'min(420px, 80vw)', height: 16 }} />
            <span className="sk" style={{ width: 'min(360px, 70vw)', height: 16 }} />
            <span className="sk" style={{ width: 300, height: 54, marginTop: 8 }} />
          </div>
          <div className="hero__visual" style={{ background: 'transparent' }}>
            <span className="sk" style={{ position: 'absolute', inset: 0 }} />
          </div>
        </div>
      </section>
      <div className="ticker" aria-hidden="true">
        <div className="shell" style={{ paddingBlock: 6 }}>
          <span className="sk sk--ink" style={{ width: '100%', height: 16 }} />
        </div>
      </div>
      <section className="section" aria-hidden="true">
        <div className="shell sk-index">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="sk-index__row" key={index}>
              <span className="sk" style={{ width: 42, height: 42, borderRadius: '50%' }} />
              <div style={{ display: 'grid', gap: 8 }}>
                <span className="sk" style={{ width: `${48 + index * 9}%`, height: 22 }} />
                <span className="sk" style={{ width: `${74 + index * 4}%`, height: 14 }} />
              </div>
              <span className="sk" style={{ width: 84, height: 16, justifySelf: 'end' }} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
