import { useCallback, useEffect, useState } from 'react'
import { readImage } from '../lib/images.js'
import { mainImages } from '../lib/storage.js'

const withUrl = (record) => ({ ...record, url: URL.createObjectURL(record.blob) })

export function useImages(onError, store = mainImages) {
  const [images, setImages] = useState({})

  useEffect(() => {
    let cancelled = false
    store.getAll()
      .then((records) => {
        if (cancelled) return
        setImages(Object.fromEntries(records.map((r) => [r.id, withUrl(r)])))
      })
      .catch(() => onError('Could not read saved images from this browser.'))
    return () => {
      cancelled = true
    }
  }, [onError, store])

  const add = useCallback(
    async (file, anySize) => {
      const record = { id: crypto.randomUUID(), name: file.name, blob: file, ...(await readImage(file, anySize)) }
      try {
        await store.put(record)
      } catch {
        onError(`${file.name} is usable now but could not be saved, so a refresh will lose it.`)
      }
      setImages((current) => ({ ...current, [record.id]: withUrl(record) }))
      return record
    },
    [onError, store],
  )

  const remove = useCallback(
    (id) => {
      store.delete(id).catch(() => onError('Could not delete the saved image.'))
      setImages((current) => {
        const { [id]: gone, ...rest } = current
        if (gone) URL.revokeObjectURL(gone.url)
        return rest
      })
    },
    [onError, store],
  )

  const clear = useCallback(() => {
    store.clear().catch(() => onError('Could not clear saved images.'))
    setImages((current) => {
      Object.values(current).forEach((image) => URL.revokeObjectURL(image.url))
      return {}
    })
  }, [onError, store])

  return { images, add, remove, clear }
}
