export default function AdminLoading() {
  return (
    <div aria-hidden="true" style={{ display: 'grid', gap: 22 }}>
      <div style={{ display: 'grid', gap: 10 }}>
        <span className="sk" style={{ width: 220, height: 30 }} />
        <span className="sk" style={{ width: 'min(420px, 70vw)', height: 14 }} />
      </div>
      <div className="adm-stats">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} style={{ display: 'grid', gap: 10, padding: 16, border: '1px solid var(--line)' }}>
            <span className="sk" style={{ width: '58%', height: 11 }} />
            <span className="sk" style={{ width: 64, height: 34 }} />
            <span className="sk" style={{ width: '72%', height: 11 }} />
          </div>
        ))}
      </div>
      <div className="adm-columns">
        {Array.from({ length: 2 }).map((_, column) => (
          <div key={column} style={{ display: 'grid', gap: 12, padding: 18, border: '1px solid var(--line-strong)', background: 'var(--sheet)' }}>
            <span className="sk" style={{ width: 180, height: 14 }} />
            {Array.from({ length: 4 }).map((__, row) => (
              <div key={row} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span className="sk" style={{ width: 60, height: 12 }} />
                <span className="sk" style={{ width: '100%', height: 18 }} />
                <span className="sk" style={{ width: 70, height: 20 }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
