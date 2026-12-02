import { useCallback, useEffect, useState } from 'react'
import { clearTemplate, getTemplate, putTemplate } from '../lib/storage.js'
import { pickTemplateFiles, prepareTemplate } from '../lib/template.js'
import { unzipTemplate } from '../lib/templateZip.js'

export function useTemplate(onError) {
  const [template, setTemplate] = useState(null)

  const show = useCallback((next) => {
    setTemplate((current) => {
      current?.urls.forEach((url) => URL.revokeObjectURL(url))
      return next
    })
  }, [])

  useEffect(() => {
    let cancelled = false
    getTemplate()
      .then(async (saved) => {
        if (!saved) return
        const prepared = await prepareTemplate(saved)
        if (!cancelled) show(prepared)
      })
      .catch(() => onError('Could not read the saved template.'))
    return () => {
      cancelled = true
    }
  }, [onError, show])

  const load = useCallback(
    async (files) => {
      const [first] = files
      const zip = files.length === 1 && !first.webkitRelativePath && /\.zip$/i.test(first.name)
      const picked = pickTemplateFiles(zip ? unzipTemplate(new Uint8Array(await first.arrayBuffer()), first.name) : files)
      show(await prepareTemplate(picked))
      try {
        await putTemplate(picked)
      } catch {
        onError('The template works now but could not be saved, so a refresh will lose it.')
      }
    },
    [onError, show],
  )

  const clear = useCallback(() => {
    clearTemplate().catch(() => onError('Could not clear the saved template.'))
    show(null)
  }, [onError, show])

  return { template, load, clear }
}
