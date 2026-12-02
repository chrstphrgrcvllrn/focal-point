import { ClipboardDocumentIcon } from '@heroicons/react/24/outline'

// One line of CSS in colour. The text is unchanged, so selecting it still copies the CSS.
const TOKEN = /(#[a-z][\w-]*|[a-z-]+(?=\s*:)|[a-z]+(?=\()|-?\d+(?:\.\d+)?(?:px|deg|%)?)/i

const kind = (token) => {
  if (token.startsWith('#')) return 'selector'
  if (/^-?\d/.test(token)) return 'number'
  return token === 'transform' ? 'property' : 'function'
}

export default function CssCode({ css, label, onCopy }) {
  // Splitting on a captured pattern puts the matches at the odd places.
  return (
    <div className="css-code">
      <pre>
        {css.split(new RegExp(TOKEN, 'gi')).map((part, i) =>
          i % 2 ? <span key={i} className={`css-${kind(part)}`}>{part}</span> : part,
        )}
      </pre>
      <button type="button" className="css-copy" aria-label={`Copy CSS for ${label}`} title="Copy to clipboard"
        onClick={() => onCopy(css)}>
        <ClipboardDocumentIcon className="icon small" />
      </button>
    </div>
  )
}
