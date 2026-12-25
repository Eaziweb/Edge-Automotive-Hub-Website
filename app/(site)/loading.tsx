export default function SiteLoading() {
  return (
    <>
      <section className="hero" aria-hidden="true">
        <div className="shell hero__grid">
          <div className="hero__copy" style={{ display: 'grid', gap: 18 }}>
            <span className="sk sk--ink" style={{ width: 180, height: 14 }} />
            <span className="sk sk--ink" style={{ width: 'min(460px, 82vw)', height: 'clamp(38px, 6vw, 56px)' }} />
            <span className="sk sk--ink" style={{ width: 'min(520px, 88vw)', height: 'clamp(38px, 6vw, 56px)' }} />
            <span className="sk sk--ink" style={{ width: 'min(420px, 80vw)', height: 16 }} />
            <span className="sk sk--ink" style={{ width: 300, height: 52, marginTop: 8 }} />
          </div>
        </div>
      </section>
      <section className="section" aria-hidden="true">
        <div className="shell sk-index">
          {Array.from({ length: 5 }).map((_, index) => (
            <div className="sk-index__row" key={index}>
              <span className="sk" style={{ width: `${44 + index * 8}%`, height: 22 }} />
              <span className="sk" style={{ width: `${70 + index * 4}%`, height: 14 }} />
            </div>
          ))}
        </div>
      </section>
    </>
  )
}
