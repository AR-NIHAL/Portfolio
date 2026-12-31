import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent, ReactNode } from 'react'
import { profile, projects, sections } from './content'
import { Icon, Mark, Wave } from './Icons'
import { createAmbience } from './audio'
import Stage from './scene/Stage'
import { Overlay } from './Overlay'
import type { Panel } from './Overlay'

function useMotionPreference() {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => matchMedia(query).matches)
  useEffect(() => {
    const mq = matchMedia(query)
    const change = () => setReduced(mq.matches)
    mq.addEventListener('change', change)
    return () => mq.removeEventListener('change', change)
  }, [])
  return [reduced, () => setReduced(!reduced)] as const
}

function useAmbience(chapter: number, quiet: boolean) {
  const audio = useRef<ReturnType<typeof createAmbience> | null>(null)
  const [sound, setSound] = useState(false)
  const [error, setError] = useState(false)
  useEffect(() => {
    const adjust = () => audio.current?.quiet(quiet || document.hidden)
    adjust()
    document.addEventListener('visibilitychange', adjust)
    return () => document.removeEventListener('visibilitychange', adjust)
  }, [quiet])
  useEffect(() => { audio.current?.tune(chapter) }, [chapter])
  useEffect(() => () => { audio.current?.stop() }, [])

  function toggle() {
    if (audio.current) {
      audio.current.stop()
      audio.current = null
      setSound(false)
      return
    }
    const fail = () => {
      audio.current?.stop()
      audio.current = null
      setSound(false)
      setError(true)
    }
    setError(false)
    try {
      const current = audio.current = createAmbience()
      current.tune(chapter)
      setSound(true)
      current.start().catch(() => { if (audio.current === current) fail() })
    } catch { fail() }
  }
  return { sound, toggle, error }
}

function ContactLinks() {
  const [feedback, setFeedback] = useState('')
  const email = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 3000)
    return () => window.clearTimeout(timer)
  }, [feedback])

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setFeedback('Email copied')
    } catch {
      if (email.current) {
        const range = document.createRange()
        range.selectNodeContents(email.current.firstChild ?? email.current)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      }
      setFeedback('Email selected. Copy it from your browser.')
    }
  }

  return <div className="contact-tools">
    <a ref={email} href={'mailto:' + profile.email}>{profile.email}<Icon name="diagonal" /></a>
    <button className="copy" type="button" title="Copy email address" aria-label="Copy email address" onClick={copy}>
      <Icon name={feedback === 'Email copied' ? 'tick' : 'copy'} />
    </button>
    <span className="copy-result" role="status">{feedback}</span>
  </div>
}

const currentIndex = () => Math.max(0, sections.findIndex(section => '#' + section.id === location.hash))

export default function App() {
  const [chapter, setChapter] = useState(currentIndex)
  const [panel, setPanel] = useState<Panel>(null)
  const [reduced, toggleMotion] = useMotionPreference()
  const { sound, toggle, error } = useAmbience(chapter, panel !== null)
  const shell = useRef<HTMLDivElement>(null)
  const mobileMenu = useRef<HTMLButtonElement>(null)
  const [menu, setMenu] = useState(false)
  const audioAvailable = typeof window.AudioContext !== 'undefined'
  const nextIndex = (chapter + 1) % sections.length

  useLayoutEffect(() => {
    const restoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    const jump = () => {
      setMenu(false)
      setPanel(null)
      const target = document.getElementById(sections[currentIndex()].id)
      if (target) window.scrollTo({ top: target.offsetTop, behavior: 'instant' })
    }
    if (location.hash) jump()
    window.addEventListener('popstate', jump)
    return () => {
      history.scrollRestoration = restoration
      window.removeEventListener('popstate', jump)
    }
  }, [])

  useEffect(() => {
    if (!menu) return
    shell.current?.querySelector<HTMLElement>('.main-nav a[aria-current]')?.focus({ preventScroll: true })
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenu(false); mobileMenu.current?.focus() }
    }
    const wide = matchMedia('(min-width: 761px)')
    const close = () => setMenu(false)
    window.addEventListener('keydown', esc)
    window.addEventListener('scroll', close, { passive: true })
    wide.addEventListener('change', close)
    return () => {
      window.removeEventListener('keydown', esc)
      window.removeEventListener('scroll', close)
      wide.removeEventListener('change', close)
    }
  }, [menu])

  function go(index: number, event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (menu) { setMenu(false); mobileMenu.current?.focus() }
    const id = sections[index].id
    const frame = shell.current!
    delete frame.dataset.focusTarget
    if (event.detail === 0 || event.currentTarget.matches('.skip-link, :focus-visible')) {
      const heading = document.getElementById('heading-' + index)
      if (heading && !heading.closest('[inert]')) heading.focus({ preventScroll: true })
      else frame.dataset.focusTarget = String(index)
    }
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id)
    const top = document.getElementById(id)?.offsetTop ?? 0
    window.scrollTo({ top, behavior: reduced ? 'instant' : 'smooth' })
  }

  function section(index: number, children: ReactNode) {
    return <section className={'chapter chapter-' + sections[index].id} data-chapter={index}
      aria-labelledby={'heading-' + index}>{children}</section>
  }

  function openPanel(event: MouseEvent<HTMLButtonElement>, value: NonNullable<Panel>) {
    // WebKit doesn't always focus a clicked button, so establish a return target.
    event.currentTarget.focus({ preventScroll: true })
    setPanel(value)
  }

  return <div className="site" ref={shell} data-active={chapter} data-reduced={reduced}>
    <a className="skip-link" href="#projects" onClick={e => go(2, e)}>Skip to projects</a>
    <div className="track" aria-hidden="true">
      {sections.map(({ id }) => <div key={id} id={id} className="step" />)}
    </div>
    <Stage paused={panel !== null} reduced={reduced} onChange={setChapter} />

    <header className="masthead" onBlur={event => {
      if (menu && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false)
    }}>
      <a className="identity" aria-label={profile.name + ' — Home'} href="#home" onClick={e => go(0, e)}>
        <Mark /><span>{profile.name}</span>
      </a>
      <nav className={'main-nav' + (menu ? ' is-open' : '')} aria-label="Primary" id="navigation">
        {sections.map(({ label, id }, i) => <a key={id} aria-current={i === chapter ? 'location' : undefined}
          href={'#' + id} onClick={e => go(i, e)}>{label}</a>)}
      </nav>
      <div className="header-actions">
        <a className="talk" href={'mailto:' + profile.email}>Let’s talk <Icon name="diagonal" /></a>
        <button className="menu-action" ref={mobileMenu} aria-controls="navigation" aria-expanded={menu}
          aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)}>
          <Icon name={menu ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
    {menu && <button aria-label="Dismiss menu" className="menu-scrim" onClick={() => setMenu(false)} tabIndex={-1} />}
    <div className="frame" aria-hidden="true"><i /><i /><i /><i /></div>

    <main className="chapters">
      {section(0, <>
        <p className="kicker">{profile.role}</p>
        <h1 id="heading-0" tabIndex={-1}>I am<br /><em>{profile.name}.</em></h1>
        <p className="description">{profile.introduction}</p>
      </>)}

      {section(1, <>
        <p className="kicker">About me</p>
        <h2 id="heading-1" tabIndex={-1}>Behind<br /><em>the code.</em></h2>
        <p className="description">{profile.about}</p>
        <a className="text-link" href="#projects" onClick={e => go(2, e)}>Explore projects <Icon name="arrow" /></a>
      </>)}

      {section(2, <>
        <p className="kicker">Interactive projects</p>
        <h2 id="heading-2" tabIndex={-1}>Selected <em>work.</em></h2>
        <div className="work-list">
          {projects.map(({ id, name, kind }, index) =>
            <button key={id} className="project-row" onClick={e => openPanel(e, { type: 'project', index })}>
              <span className="number">0{index + 1}</span>
              <span className="project-name">{name}</span>
              <span className="project-type">{kind}</span>
              <Icon name="diagonal" />
            </button>)}
        </div>
      </>)}

      {section(3, <>
        <p className="kicker">Get in touch</p>
        <h2 id="heading-3" tabIndex={-1}>Let’s<br className="desktop-break" /> <em>connect.</em></h2>
        <p className="description">Have a project in mind? I’d love to hear about it.</p>
        <ContactLinks />
      </>)}
    </main>

    {chapter < 3 && <button className="inspect" onClick={e => openPanel(e, { type: 'suit' })} aria-label="Inspect suit in 3D">
      <span className="inspect-point"><Icon name="plus" className="point-plus" /><Icon name="cube" className="point-cube" /></span>
      <span className="inspect-leader" aria-hidden="true" />
      <span className="inspect-label">Inspect suit</span>
    </button>}

    <footer className="controls">
      <div className="preferences">
        <button className="sound" aria-pressed={sound} onClick={toggle} disabled={!audioAvailable}
          title={audioAvailable ? 'Toggle ambient sound' : 'Web Audio is unavailable in this browser'}>
          <Wave /><span>{!audioAvailable ? 'No audio' : error ? 'Retry audio' : sound ? 'Sound on' : 'Sound off'}</span>
        </button>
        <span className="separator" aria-hidden="true" />
        <button className="motion" title={reduced ? 'Enable motion' : 'Reduce motion'}
          aria-label={reduced ? 'Enable motion' : 'Reduce motion'} onClick={toggleMotion}>
          <Icon name={reduced ? 'play' : 'pause'} />
        </button>
      </div>
      <a className="scroll-cue" href={'#' + sections[nextIndex].id} onClick={e => go(nextIndex, e)}>
        {chapter < 3 ? <><span className="mouse" aria-hidden="true"><i /></span><Icon name="down" className="touch-arrow" />Scroll to explore</>
          : <><Icon name="up" />Back to top</>}
      </a>
      <nav aria-label="Scene progress" className="progress">
        <span aria-hidden="true">0{chapter + 1}</span>
        <div className="segments">
          {sections.map(({ id, label }, index) => <a key={id} href={'#' + id} aria-label={'Go to ' + label}
            onClick={e => go(index, e)} aria-current={index === chapter ? 'step' : undefined}
            className={index <= chapter ? 'filled' : ''} />)}
        </div>
        <span aria-hidden="true">04</span>
      </nav>
    </footer>
    {panel && <Overlay panel={panel} onChange={setPanel} reduced={reduced} />}
  </div>
}
