export function Ticker({ items }: { items: string[] }) {
  if (!items.length) return null

  return (
    <div className="specialty-strip">
      <div className="shell">
        <ul className="specialty-strip__list">
          {items.map((item, index) => (
            <li key={`${item}-${index}`}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
