import { useEffect, useState } from 'react'
import { upgrade } from '../lib/gradient.js'
import { loadState, saveState } from '../lib/storage.js'

const initial = () => ({
  versions: [], // one per image: { id, imageId, name }
  gradients: {}, // card or row key -> ::before and ::after layers (see lib/gradient.js)
  content: {}, // card or row key -> edited fields
  marks: {}, // versionId -> car box or point, as fractions of the image
  refs: [], // positions loaded from a reference file
  sizeImages: {}, combination: {}, tabEdits: {}, assets: [], // size id -> versionIds picked for it ('' = not chosen yet), with one image per size
  moved: {}, // versionId -> sizeId -> position
  customSizes: [], // sizes the user typed (see customSize in data/presets.js)
  feed: null, // { name, text } of the uploaded CSV
  global: null, // the optional global workbook, filling the feed's blanks (see lib/global.js)
  feedMoved: {}, // feed row key -> position
  rowList: null, // feed rows added or removed (see lib/rows.js)
  rowHistory: [], // earlier rowLists, for undo
  view: { helpSeen: false, imageMode: '', route: '', started: false, zoom: 0, theme: '', focus: false, withOthers: false, tablePlatforms: [], stages: [], tableStages: [], noImagePath: '', hideNoImageRowsIn: [], hiddenImages: [], carArea: true, tab: 'previews', showMark: true, guides: { safe: true, car: false, grid: false }, afterOnly: true, sortBy: 'size', showCss: true, chosenSizes: [], hiddenColumns: [], tableSort: null, tableFilters: {}, tableSheet: '', sheetViews: {}, rowHeight: '', columnWidths: {}, frozenColumns: [], step: 10 },
})

export function useSavedState(onError) {
  const [state, setState] = useState(() => {
    const saved = { ...initial(), ...loadState() }
    const gradients = Object.fromEntries(Object.entries(saved.gradients).map(([key, value]) => [key, upgrade(value)]))
    return { ...saved, gradients, view: { ...initial().view, ...saved.view } }
  })

  useEffect(() => {
    if (!saveState(state)) {
      onError('Settings could not be saved. Browser storage may be full or blocked.')
    }
  }, [state, onError])

  return [state, setState, initial]
}
