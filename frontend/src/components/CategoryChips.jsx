export default function CategoryChips({ categories, activeId, onSelect }) {
  return (
    <div className="chip-row">
      <button className={`chip ${!activeId ? 'active' : ''}`} onClick={() => onSelect(null)}>
        All
      </button>
      {categories.map((c) => (
        <button
          key={c.id}
          className={`chip ${activeId === c.id ? 'active' : ''}`}
          onClick={() => onSelect(c.id)}
        >
          {c.name}
        </button>
      ))}
    </div>
  )
}
