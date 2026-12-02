import { useCallback, useEffect, useState } from 'react'
import { readImage } from '../lib/images.js'
import { clearImages, deleteImage, getAllImages, putImage } from '../lib/storage.js'

const withUrl = (record) => ({ ...record, url: URL.createObjectURL(record.blob) })

export function useImages(onError) {
  const [images, setImages] = useState({})

  useEffect(() => {
    let cancelled = false
    getAllImages()
      .then((records) => {
        if (cancelled) return
        setImages(Object.fromEntries(records.map((r) => [r.id, withUrl(r)])))
      })
      .catch(() => onError('Could not read saved images from this browser.'))
    return () => {
      cancelled = true
    }
  }, [onError])

  const add = useCallback(
    async (file) => {
      const record = { id: crypto.randomUUID(), name: file.name, blob: file, ...(await readImage(file)) }
      try {
        await putImage(record)
      } catch {
        onError(`${file.name} is usable now but could not be saved, so a refresh will lose it.`)
      }
      setImages((current) => ({ ...current, [record.id]: withUrl(record) }))
      return record
    },
    [onError],
  )

  const remove = useCallback(
    (id) => {
      deleteImage(id).catch(() => onError('Could not delete the saved image.'))
      setImages((current) => {
        const { [id]: gone, ...rest } = current
        if (gone) URL.revokeObjectURL(gone.url)
        return rest
      })
    },
    [onError],
  )

  const clear = useCallback(() => {
    clearImages().catch(() => onError('Could not clear saved images.'))
    setImages((current) => {
      Object.values(current).forEach((image) => URL.revokeObjectURL(image.url))
      return {}
    })
  }, [onError])

  return { images, add, remove, clear }
}
