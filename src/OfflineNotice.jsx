import { useEffect, useRef, useState } from 'react'

export default function OfflineNotice() {
  const [waiting, setWaiting] = useState(null)
  const confirm = useRef(false)

  useEffect(() => {
    const service = navigator.serviceWorker
    if (!import.meta.env.PROD || !service || !window.isSecureContext) return
    const listener = new AbortController()
    const options = { signal: listener.signal }

    function changed() {
      if (confirm.current) location.reload()
      setWaiting(null)
    }

    service.addEventListener('controllerchange', changed, options)
    service.register(new URL('sw.js', document.baseURI), { type: 'module' }).then(registration => {
      if (listener.signal.aborted) return
      function refresh() {
        if (registration.waiting && service.controller) setWaiting(registration.waiting)
      }
      function watch() {
        registration.installing?.addEventListener('statechange', refresh, options)
      }
      registration.addEventListener('updatefound', watch, options)
      watch()
      refresh()
    }).catch(() => {})

    return () => listener.abort()
  }, [])

  if (!waiting) return null
  return (
    <aside className="offline-notice panel" aria-label="Atualização do guia">
      <p>Uma nova versão do guia está pronta para uso offline.</p>
      <button className="button" type="button" onClick={() => {
        confirm.current = true
        waiting.postMessage('activate-update')
      }}>Atualizar guia</button>
    </aside>
  )
}
