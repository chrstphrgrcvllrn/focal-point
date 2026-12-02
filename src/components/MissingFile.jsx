import { PlusIcon } from '@heroicons/react/24/outline'

// An image the feed names that hasn't been added yet.
export default function MissingFile({ name, onFile }) {
  const take = (list) => {
    const file = [...list].find((f) => f.type.startsWith('image/'))
    if (file) onFile(file)
  }
  return (
    <li className="missing" title={name} onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); take(e.dataTransfer.files) }}>
      <label className="file">
        <PlusIcon className="icon" />
        <span>Add image</span>
        <span className="missing-name">{name}</span>
        <input type="file" accept="image/*" aria-label={`Add ${name}`}
          onChange={(e) => { take(e.target.files); e.target.value = '' }} />
      </label>
    </li>
  )
}
