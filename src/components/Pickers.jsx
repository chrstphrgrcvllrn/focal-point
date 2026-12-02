import { ArrowUpTrayIcon, FolderIcon, TableCellsIcon } from '@heroicons/react/24/outline'

// The three things to load. Large cards on the empty page, ordinary buttons once something is in.
// Each stays orange until it has something.
export default function Pickers({ large, loaded, onImages, onTemplate, onFeed }) {
  const pickers = [
    { key: 'images', title: 'Add images', note: 'Click, or drag and drop', Icon: ArrowUpTrayIcon, accept: 'image/*', multiple: true, onFiles: onImages },
    // webkitdirectory lets the picker choose the whole template folder.
    { key: 'template', title: 'Template folder', note: 'Optional: real text and elements', Icon: FolderIcon, webkitdirectory: '', onFiles: onTemplate },
    { key: 'feed', title: 'Feed (CSV / XLSX)', note: 'Optional: the full output', Icon: TableCellsIcon, accept: '.csv,.xlsx,text/csv', onFiles: ([file]) => onFeed(file) },
  ]

  // Once loaded, Add images stays the main button.
  return pickers.map(({ key, title, note, Icon, onFiles, ...input }) => (
    <label key={key} title={loaded[key] ? undefined : 'Nothing selected yet'}
      className={`${large ? 'start-card' : 'btn'} file ${loaded[key] ? (key === 'images' ? 'btn-primary' : '') : 'pending'}`}>
      <Icon className="icon" />
      {large ? (
        <>
          <strong>{title}</strong>
          <span>{note}</span>
        </>
      ) : title}
      <input type="file" {...input}
        onChange={(event) => {
          const files = [...event.target.files]
          event.target.value = ''
          onFiles(files)
        }} />
    </label>
  ))
}
