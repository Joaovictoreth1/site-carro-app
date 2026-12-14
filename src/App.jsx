import { useEffect, useRef, useState } from 'react'
import { decodeLayout, layoutLink, layouts, powerPath } from './drivetrain.js'
import { Atlas, Comparison } from './Atlas.jsx'
import Learn from './Learn.jsx'
import { useReading } from './reading.js'
import Viewer from './Viewer.jsx'
import CurveLab from './CurveLab.jsx'
import GearLab from './GearLab.jsx'
import Differential from './Differential.jsx'
import GripLab from './GripLab.jsx'
import Journal from './Journal.jsx'
import OfflineNotice from './OfflineNotice.jsx'
import './App.css'
import './Cinema.css'
import './Curve.css'

const routes = [
  { id: 'inicio', label: 'Início' },
  { id: 'tracoes', label: 'Trações' },
  { id: 'comparar', label: 'Comparar' },
  { id: 'atlas', label: 'Atlas' },
  { id: 'curva', label: 'Curvas' },
  { id: 'relacoes', label: 'Relações' },
  { id: 'diferencial', label: 'Diferencial' },
  { id: 'aderencia', label: 'Aderência' },
  { id: 'revisao', label: 'Revisão' },
  { id: 'caderno', label: 'Caderno' },
  { id: 'notas', label: 'Notas' },
]

const resources = [
  ['Vite', 'https://vite.dev/'], ['React', 'https://react.dev/'],
  ['GitHub', 'https://github.com/vitejs/vite'], ['Discord', 'https://chat.vite.dev/'],
  ['X.com', 'https://x.com/vite_js'], ['Bluesky', 'https://bsky.app/profile/vite.dev'],
]

function Navigation({ active, label, onClick }) {
  return (
    <nav aria-label={label}>
      {routes.map(({ id, label }) => (
        <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={onClick}>{label}</a>
      ))}
    </nav>
  )
}

function Header() {
  const [active, setActive] = useState('inicio')
  const header = useRef(null)
  const menu = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    const sections = routes.map(({ id }) => document.getElementById(id))
    const desktop = window.matchMedia('(min-width: 46rem)')
    let frame
    const update = () => {
      const readingLine = header.current.offsetHeight + Math.min(window.innerHeight * .25, 160)
      const atBottom = window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight
      const target = sections.find(section => '#' + section.id === window.location.hash)
      const targetVisible = target && target.getBoundingClientRect().top >= 0 && target.getBoundingClientRect().top < window.innerHeight
      const bottomId = targetVisible ? target.id : routes.at(-1).id
      setActive(atBottom ? bottomId : sections.findLast(section => section.getBoundingClientRect().top <= readingLine)?.id ?? 'inicio')
    }
    const schedule = () => {
      if (frame !== undefined) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        update()
      })
    }
    const closeAtDesktop = () => {
      if (desktop.matches) menu.current.open = false
    }

    const resize = new ResizeObserver(schedule)
    resize.observe(document.querySelector('main'))
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', schedule)
    desktop.addEventListener('change', closeAtDesktop)
    schedule()
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', schedule)
      desktop.removeEventListener('change', closeAtDesktop)
      cancelAnimationFrame(frame)
    }
  }, [])

  function navigate(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    menu.current.open = false
    document.getElementById(event.currentTarget.hash.slice(1)).focus({ preventScroll: true })
  }

  function escapeMenu(event) {
    if (event.key !== 'Escape' || !menu.current.open) return
    menu.current.open = false
    toggle.current.focus()
  }

  return (
    <header className="header" ref={header}>
      <div className="wrap header-inner">
        <a className="brand" href="#inicio"><span aria-hidden="true">↱</span> ROTA <b>03</b></a>
        <div className="desktop-nav"><Navigation active={active} label="Navegação principal" /></div>
        <details className="mobile-menu" ref={menu} onKeyDown={escapeMenu}>
          <summary ref={toggle}>Menu <span aria-hidden="true">+</span></summary>
          <Navigation active={active} label="Navegação móvel" onClick={navigate} />
        </details>
        <span className="header-index label">Guia automotivo</span>
      </div>
    </header>
  )
}

function Diagram({ front, rear }) {
  return (
    <svg className="diagram" viewBox="0 0 600 350" aria-hidden="true" focusable="false">
      <path className="diagram-grid" d="M36 66h528M36 132h528M36 198h528M36 264h528M102 30v290M168 30v290M234 30v290M300 30v290M366 30v290M432 30v290M498 30v290" />
      <path className="diagram-outline" d="M136 103l51-19h251l37 23 38 25 16 43-16 43-38 25-37 23H187l-51-19-46-22-18-50 18-50z M244 111h139l49 31v66l-49 31H244l-23-22v-84z M252 129h121l29 18v56l-29 18H252l-13-13v-66z" />
      <path className="diagram-outline" d="M94 175h414M300 94v162" strokeDasharray="5 9" />
      <g className="axle" data-powered={front}>
        <path d="M157 86v178" />
        <rect x="123" y="62" width="68" height="30" rx="8" />
        <rect x="123" y="258" width="68" height="30" rx="8" />
        <circle cx="157" cy="175" r="10" />
      </g>
      <g className="axle" data-powered={rear}>
        <path d="M448 86v178" />
        <rect x="414" y="62" width="68" height="30" rx="8" />
        <rect x="414" y="258" width="68" height="30" rx="8" />
        <circle cx="448" cy="175" r="10" />
      </g>
      <path className="diagram-direction" d="M55 175h-24m8-8-8 8 8 8" />
    </svg>
  )
}

function App() {
  const [layout, setLayout] = useState(() => decodeLayout(new URL(location.href)))
  const { preferences, updatePreferences, reduced, stored } = useReading()

  useEffect(() => {
    function restore() {
      setLayout(decodeLayout(new URL(location.href)))
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  function selectLayout(next) {
    setLayout(next)
    const url = layoutLink(location.href, next.id)
    url.hash = location.hash
    history.replaceState(null, '', url)
  }

  return (
    <>
      <a href="#conteudo" className="skip">Pular para o conteúdo</a>
      <Header />
      <main id="conteudo" tabIndex={-1}>
        <section className="hero wrap" id="inicio" tabIndex={-1} aria-labelledby="titulo">
          <p className="label eyebrow"><span /> Guia de bolso <span className="divider">/</span> Dinâmica veicular</p>
          <div className="hero-grid">
            <h1 id="titulo"><span>De onde vem</span> <em>a tração?</em></h1>
            <div className="hero-intro">
              <p>Dianteira, traseira ou integral? Veja quais rodas recebem força em cada configuração.</p>
              <a className="cta" href="#tracoes">Explorar trações <span aria-hidden="true">↓</span></a>
            </div>
          </div>
          <div className="hero-index" aria-label="Configurações no guia">
            {layouts.map(item => <a key={item.id} href={layoutLink(location.href, item.id).href} onClick={event => {
              if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
              event.preventDefault()
              history.pushState(null, '', event.currentTarget.href)
              setLayout(item)
              const target = document.getElementById('tracoes')
              target.focus({ preventScroll: true })
              target.scrollIntoView()
            }}><b>{item.code}</b><span>{item.label}</span></a>)}
          </div>
        </section>
        <section className="explorer wrap" id="tracoes" tabIndex={-1} aria-labelledby="explorar">
          <div className="section-bar">
            <p className="label">01 / Visualizador</p>
            <h2 id="explorar">Caminho da força</h2>
            <p className="label section-index">Esquema conceitual</p>
          </div>
          <div className="console">
            <div className="controls">
              <fieldset>
                <legend className="label">Selecione uma configuração</legend>
                {layouts.map(item => (
                  <label className="choice" key={item.id}>
                    <input type="radio" name="tracao" value={item.id} checked={layout.id === item.id} onChange={() => selectLayout(item)} />
                    <span className="choice-body"><span className="code">{item.code}</span> {item.label}</span>
                  </label>
                ))}
              </fieldset>
              <div className="reading" aria-live="polite" aria-atomic="true">
                <h3>{layout.lead}</h3>
                <p>{layout.description}</p>
                <p>{layout.application}</p>
              </div>
            </div>
            <figure className="plate">
              <div className="plate-header label"><span>Esquema / {layout.code}</span><span>Frente ←</span></div>
              <Viewer key={String(reduced)} layout={layout} reduced={reduced} diagram={<Diagram front={layout.front} rear={layout.rear} />} />
              <figcaption className="label"><span><i /> Eixo motriz</span><span><i /> Eixo sem tração</span></figcaption>
            </figure>
          </div>
          <div className="power-path">
            <h3>Do motor aos eixos</h3>
            <ol>{powerPath(layout).map(part => <li key={part.id}><strong>{part.label}</strong><p>{part.detail}</p></li>)}</ol>
          </div>
        </section>
        <Comparison />
        <Atlas />
        <CurveLab />
        <GearLab />
        <Differential />
        <GripLab />
        <Learn />
        <Journal />
        <section className="notes wrap" id="notas" tabIndex={-1} aria-labelledby="notas-title">
          <p className="label">10 / Leitura do esquema</p>
          <div>
            <h2 id="notas-title">Um mapa, não uma medição.</h2>
            <p>O esquema indica quais eixos podem receber força. Ele não mede a distribuição de torque, não simula desempenho e não representa um modelo específico.</p>
            <fieldset className="preferences">
              <legend>Ajustes de leitura</legend>
              <label><input type="checkbox" checked={preferences.large} onChange={e => updatePreferences('large', e.target.checked)} /> Texto ampliado</label>
              <label><input type="checkbox" checked={preferences.contrast} onChange={e => updatePreferences('contrast', e.target.checked)} /> Contraste reforçado</label>
              <label><input type="checkbox" checked={preferences.motion} onChange={e => updatePreferences('motion', e.target.checked)} /> Reduzir movimento</label>
              <p>Os ajustes são locais ao navegador. A preferência do sistema por movimento reduzido sempre prevalece.</p>
              {!stored && <p role="status">Armazenamento indisponível. Os ajustes valem só nesta página.</p>}
            </fieldset>
            <details>
              <summary>Links do protótipo original</summary>
              <ul>{resources.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
            </details>
          </div>
        </section>
      </main>
      <footer className="footer"><div className="wrap"><p className="label">Rota 03 / Guia automotivo</p><a href="#inicio">Voltar ao início ↑</a></div></footer>
      <OfflineNotice />
    </>
  )
}

export default App
