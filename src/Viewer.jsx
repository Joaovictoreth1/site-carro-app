import { useEffect, useRef, useState } from 'react'

const angles = [
  ['diagonal', 'Perspectiva'],
  ['cima', 'Vista superior'],
  ['frente', 'Vista frontal'],
]

export default function Viewer({ layout, reduced, diagram }) {
  const [state, setState] = useState('diagram')
  const [view, setView] = useState('diagonal')
  const [motion, setMotion] = useState(false)
  const [message, setMessage] = useState('')
  const canvas = useRef(null)
  const scene = useRef(null)
  const epoch = useRef(0)
  const ready = state === 'model' && !reduced

  function close(label) {
    epoch.current += 1
    scene.current?.dispose()
    scene.current = null
    canvas.current?.replaceChildren()
    setState('diagram')
    setMotion(false)
    setMessage(label)
  }

  useEffect(() => () => {
    epoch.current += 1
    scene.current?.dispose()
    scene.current = null
  }, [])

  useEffect(() => {
    if (ready) scene.current?.update(layout, view, motion)
  }, [ready, layout, view, motion])

  async function open() {
    if (state !== 'diagram') {
      close('Esquema 2D ativo.')
      return
    }
    if (reduced) return
    const current = ++epoch.current
    const element = document.createElement('canvas')
    const attributes = { alpha: true, antialias: true }
    let context
    try {
      context = element.getContext('webgl2', attributes)
    } catch {
      context = null
    }
    if (!context) {
      setMessage('WebGL indisponível. O esquema 2D continua ativo.')
      return
    }
    setState('loading')
    setMessage('Carregando modelo 3D local.')
    try {
      const { mountScene } = await import('./scene.js')
      if (current !== epoch.current) {
        context.getExtension('WEBGL_lose_context')?.loseContext()
        return
      }
      canvas.current.replaceChildren(element)
      scene.current = mountScene(element, context, () => close('Conexão gráfica perdida. Esquema 2D ativo.'))
      setState('model')
      setMessage('Modelo 3D ativo. A animação do fluxo está pausada.')
    } catch {
      context.getExtension('WEBGL_lose_context')?.loseContext()
      if (current === epoch.current) close('Não foi possível abrir o 3D. Esquema 2D ativo.')
    }
  }

  return (
    <>
      <div className="viewport">
        <div className="static-diagram" hidden={ready}>{diagram}</div>
        <div className="model" ref={canvas} hidden={!ready} aria-hidden="true" />
      </div>
      {!reduced && <div className="actions">
        <button type="button" className="button" aria-pressed={ready} onClick={open}>Modelo 3D</button>
        {ready && <button type="button" className="button" aria-pressed={motion} onClick={() => setMotion(!motion)}>Animar fluxo</button>}
        {state === 'loading' && <span className="label">Carregando…</span>}
      </div>}
      {ready && <div className="actions" role="group" aria-label="Ângulo do modelo">
        {angles.map(([id, label]) => (
          <button key={id} type="button" className="button" aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
        ))}
      </div>}
      <p className="viewer-status" role="status">{message}</p>
    </>
  )
}
