// The "Contains" box above a column's heading.
export default function ColumnSearch({ title, filter = {}, onFilter }) {
  return (
    // size={1} so the box takes the column's width instead of setting it.
    <input type="search" size={1} className="column-search" aria-label={`${title} contains`} placeholder="Contains…"
      value={filter.text ?? ''} onChange={(e) => onFilter({ ...filter, text: e.target.value })} />
  )
}
