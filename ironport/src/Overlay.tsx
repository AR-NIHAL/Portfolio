import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { projects } from './content'
import { media, recoverImage } from './media'
import { Icon } from './Icons'
import ProjectDemo from './projects'
import type { View, createViewer } from './viewer'
import './overlay.css'

export type Panel = { type: 'project'; index: number } | { type: 'suit' } | null
type Viewer = ReturnType<typeof createViewer>

function Suit({ reduced }: { reduced: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<Viewer | null>(null)
  const [mode, setMode] = useState<'loading' | 'live' | 'gallery'>('loading')
  const [view, setView] = useState<View>('body')
  useEffect(() => {
    const el = canvas.current!
    let active = true
    function stop() {
      viewer.current?.dispose()
      viewer.current = null
    }
    function fail() {
      stop()
      if (active) setMode('gallery')
    }
    if (!window.WebGL2RenderingContext || !el.getContext('webgl2', { alpha: true, antialias: true })) {
      fail()
      return
    }
    el.addEventListener('webglcontextlost', fail)
    import('./viewer').then(({ createViewer }) => {
      if (!active) return
      viewer.current = createViewer(el, reduced)
      setMode('live')
    }).catch(fail)
    return () => {
      active = false
      el.removeEventListener('webglcontextlost', fail)
      stop()
    }
  }, [reduced])

  function choose(v: View) {
    setView(v)
    viewer.current?.view(v)
  }
  const live = mode === 'live'
  const gallery = mode === 'gallery'
  const art = { body: media.side, helmet: media.hero, armor: media.front }
  return <>
    <div className="modal-head">
      <div className="dialog-kicker">Suit study {gallery ? ' / Gallery' : ' / 3D model'}</div>
      <h2 id="modal-title">Aster <em>01</em></h2>
    </div>
    <div className="model-window">
      <div className="reticle" aria-hidden="true" />
      <canvas ref={canvas} className="suit-model" aria-hidden={!live} role="img"
        aria-label="Interactive three-dimensional Aster flight suit. Use arrow keys to rotate and plus or minus to zoom."
        tabIndex={live ? 0 : -1}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === '+' || e.key === '=' || e.key === '-') {
            e.preventDefault()
            viewer.current?.adjust(e.key === 'ArrowLeft' ? 'left' : e.key === 'ArrowRight' ? 'right' : e.key === '-' ? 'out' : 'in')
          }
        }} />
      {gallery && <img key={view} className="suit-image" alt={'Aster flight suit ' + view + ' study'}
        onError={event => recoverImage(event.currentTarget)} src={art[view]} />}
      {live && <div className="model-zoom">
        <button aria-label="Zoom in" onClick={() => viewer.current?.adjust('in')}><Icon name="plus" /></button>
        <button aria-label="Zoom out" onClick={() => viewer.current?.adjust('out')}><Icon name="minus" /></button>
        <button aria-label="Reset view" onClick={() => choose(view)}><Icon name="reset" /></button>
      </div>}
      {mode === 'loading' && <p className="technical" role="status">Preparing the model…</p>}
    </div>
    <div className="model-footer">
      <span className="model-note">{gallery ? '3D unavailable. Explore the stills.' : 'Drag to rotate · Scroll or pinch to zoom'}</span>
      <div className="views" role="group" aria-label="Suit camera angles">
        {(['body','helmet','armor'] as const).map(v =>
          <button key={v} disabled={mode === 'loading'} aria-pressed={view === v} onClick={() => choose(v)}>
            {v === 'body' ? 'Full suit' : v === 'helmet' ? 'Helmet' : 'Armor'}
          </button>)}
      </div>
    </div>
  </>
}

interface Props {
  panel: NonNullable<Panel>
  onChange: (value: Panel) => void
  reduced: boolean
}

export function Overlay({ panel, onChange, reduced }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const project = panel.type === 'project' ? projects[panel.index] : null
  useLayoutEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement
    dialog.showModal()
    close.current?.focus({ preventScroll: true })
    return () => {
      dialog.close()
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [])
  useLayoutEffect(() => {
    const inner = ref.current?.querySelector('.dialog-inner')
    if (inner) inner.scrollTop = 0
    close.current?.focus({ preventScroll: true })
  }, [panel])

  return <dialog className={'overlay ' + (project ? 'project-dialog' : 'suit-dialog')} ref={ref}
    aria-labelledby="modal-title" onCancel={e => { e.preventDefault(); onChange(null) }}
    onClick={e => { if (e.target === e.currentTarget) onChange(null) }}>
    <button className="close" ref={close} type="button" aria-label="Close" onClick={() => onChange(null)}>
      <Icon name="close" />
    </button>
    <div className="dialog-inner">
      {panel.type === 'project' && project ? <>
        <div className="modal-head">
          <div className="dialog-kicker">Project 0{panel.index + 1} / 03</div>
          <h2 id="modal-title">{project.name}<em>.</em></h2>
          <p>{project.description}</p>
        </div>
        <ProjectDemo key={project.id} id={project.id} reducedMotion={reduced} />
        <div className="dialog-foot">
          <div className="project-stack">{project.stack.join('  /  ')}</div>
          <button className="next-project" onClick={() => onChange({ type: 'project', index: (panel.index + 1) % projects.length })}>
            Next project <Icon name="arrow" />
          </button>
        </div>
      </> : <Suit reduced={reduced} />}
    </div>
  </dialog>
}
