import { useEffect, useRef, useState } from 'react'

export default function EditDialog({ title, fields, images, hasEdits, onSave, onRevert, onClose }) {
  const dialog = useRef(null)
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.id, f.value])))

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  const save = (event) => {
    event.preventDefault()
    // Only what differs from the source is kept.
    onSave(
      Object.fromEntries(fields.filter((f) => values[f.id] !== f.original).map((f) => [f.id, values[f.id]])),
      fields.map((f) => f.id),
    )
  }

  const input = (field) => {
    const props = {
      value: values[field.id],
      onChange: (e) => setValues((v) => ({ ...v, [field.id]: e.target.value })),
    }
    if (field.type === 'area') return <textarea rows={3} {...props} />
    if (field.type === 'select') {
      const options = [...new Set(['', ...field.options, values[field.id]])]
      return (
        <select {...props}>
          {options.map((option) => (
            <option key={option} value={option}>{option || '(not set)'}</option>
          ))}
        </select>
      )
    }
    return <input type="text" list={field.type === 'image' ? 'edit-images' : undefined} {...props} />
  }

  return (
    <dialog ref={dialog} className="edit" aria-label={`Edit ${title}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}>
      <form onSubmit={save}>
        <header>
          <strong>Edit {title}</strong>
        </header>
        <div className="edit-fields">
          {fields.map((field) => (
            <label key={field.id}>
              {field.label}
              {input(field)}
            </label>
          ))}
          <datalist id="edit-images">
            {images.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <footer>
          <button type="button" disabled={!hasEdits} onClick={onRevert}>Revert this banner</button>
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary">Save</button>
        </footer>
      </form>
    </dialog>
  )
}
