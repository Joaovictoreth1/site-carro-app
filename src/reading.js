import { useEffect, useState } from 'react'
import { parsePreferences, preferenceKey, readPreferences, savePreferences } from './reading-model.js'

export function useReading() {
  const [preferences, setPreferences] = useState(() => readPreferences(window))
  const [system, setSystem] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [stored, setStored] = useState(true)
  const reduced = system || preferences.motion

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    function motion(event) {
      setSystem(event.matches)
    }
    function sync(event) {
      if (event.key === null || event.key === preferenceKey) {
        setPreferences(parsePreferences(event.newValue))
      }
    }
    media.addEventListener('change', motion)
    window.addEventListener('storage', sync)
    return () => {
      media.removeEventListener('change', motion)
      window.removeEventListener('storage', sync)
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.large = String(preferences.large)
    root.dataset.contrast = String(preferences.contrast)
    root.dataset.motion = String(reduced)
  }, [preferences.large, preferences.contrast, reduced])

  function updatePreferences(key, enabled) {
    const next = { ...preferences, [key]: enabled }
    setPreferences(next)
    setStored(savePreferences(window, next))
  }

  return { preferences, updatePreferences, reduced, stored }
}
