import { ArrowUpTrayIcon, FolderIcon, GlobeAltIcon, TableCellsIcon, XMarkIcon } from '@heroicons/react/24/outline'
import Menu from './Menu.jsx'

const TEMPLATE_INPUTS = [
  ['Folder', 'Template folder', { webkitdirectory: '' }],
  ['Zip file', 'Template zip', { accept: '.zip,application/zip' }],
]

// The things to load. Large cards on the empty page, ordinary buttons once something is in.
// Each is orange until it has something, then green. An optional one starts plain.
export default function Pickers({ large, loaded, route, added, removable, onRemove, onImages, onTemplate, onFeed, onGlobal }) {
  const pickers = [
    { key: 'images', title: 'Add images', note: 'Click, or drag and drop', Icon: ArrowUpTrayIcon, accept: 'image/*', multiple: true, onFiles: onImages },
    // webkitdirectory lets the picker choose the whole template folder.
    { key: 'template', title: 'Template', note: 'Optional: real text and elements', Icon: FolderIcon, onFiles: onTemplate },
    { key: 'feed', title: 'Feed (CSV / XLSX)', note: 'Optional: the full output', Icon: TableCellsIcon, accept: '.csv,.xlsx,text/csv', onFiles: ([file]) => onFeed(file) },
    { key: 'global', title: 'Global (XLSX)', note: 'Optional: fills the feed’s blanks', Icon: GlobeAltIcon, accept: '.csv,.xlsx,text/csv', onFiles: ([file]) => onGlobal(file), optional: true },
  ]

  // On the start page only the chosen route's pickers show, in its order.
  // It goes with the feed, so it shows wherever the feed does.
  const keys = route && (route.needs.includes('feed') ? [...route.needs, 'global'] : route.needs)
  const shown = keys ? keys.map((key) => pickers.find((picker) => picker.key === key)) : pickers
  const notes = route && { template: 'Real text and elements', feed: 'One preview per row' }
  if (route?.needs.includes('feed')) notes.images = 'The images your feed names'

    const changed = (onFiles) => (event) => {
    const files = [...event.target.files]
    event.target.value = ''
    // The template choices sit in a menu, which a file input doesn't close by itself.
    const menu = event.target.closest('details')
    if (menu) menu.open = false
    if (files.length) onFiles(files)
  }
  const state = (key) => (loaded[key] ? 'ready' : pickers.find((p) => p.key === key).optional ? '' : 'pending')
  const info = (key, note) => (added?.[key] ? `✓ ${added[key]}` : (notes?.[key] ?? note))

  // A template comes as a folder or a .zip, and one file input can't offer both.
  const template = ({ key, title, note, Icon, onFiles }) => {
    const choices = (className) =>
      TEMPLATE_INPUTS.map(([label, name, props]) => (
        <label key={name} className={`${className} file`}>
          {label}
          <input type="file" aria-label={name} {...props} onChange={changed(onFiles)} />
        </label>
      ))
    return large ? (
      <div key={key} className={`start-card ${state(key)}`}>
        <Icon className="icon" />
        <strong>{title}</strong>
        <span>{info(key, note)}</span>
        <div className="template-choices">{choices('btn')}</div>
      </div>
    ) : (
      <Menu key={key} align="left" className={`btn ${state(key)}`} label={<><Icon className="icon" />{title}</>}>
        {choices('menu-item')}
      </Menu>
    )
  }

  // Something added gets an × on its picker's corner. It sits beside the picker, not inside it,
  // so a click doesn't also open the file chooser.
  const withRemove = ({ key, title }, control) =>
    removable?.[key] ? (
      <span key={key} className="picker">
        {control}
        <button type="button" className="picker-remove" aria-label={`Remove ${title}`} title={`Remove ${title}`}
          onClick={() => onRemove(key)}>
          <XMarkIcon className="icon" />
        </button>
      </span>
    ) : control

  const control = (picker) => {
    if (picker.key === 'template') return template(picker)
    const { key, title, note, Icon, onFiles, optional, ...input } = picker
    return (
    <label key={key} title={loaded[key] || optional ? undefined : 'Nothing selected yet'}
      className={`${large ? 'start-card' : 'btn'} file ${state(key)}`}>
      <Icon className="icon" />
      {large ? (
        <>
          <strong>{title}</strong>
          <span>{info(key, note)}</span>
        </>
      ) : title}
      <input type="file" {...input} onChange={changed(onFiles)} />
    </label>
    )
  }

  return shown.map((picker) => withRemove(picker, control(picker)))
}
