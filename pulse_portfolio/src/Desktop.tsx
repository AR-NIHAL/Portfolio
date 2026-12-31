import { useCallback, useEffect, useState } from 'react'
import Icon from './Icon'
import Boot from './Boot'
import Wallpaper from './Wallpaper'
import Home from './Home'
import Explorer from './Explorer'
import Project from './Project'
import { Personal } from './Personal'
import { AudioPlayer, Arcade, Screensaver } from './Extras'
import { profile, projects } from './data'
import { appName, titles, isDialog, label, type AppId, type Language } from './windows'
import { useWindows } from './useWindows'
import { getPreference, setPreference } from './preferences'
import StartMenu, { LanguagePanel } from './StartMenu'
import Shortcuts from './Shortcuts'
import './startup.css'

function Clock() {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const i = setInterval(() => setNow(new Date()), 10000)
    return () => clearInterval(i)
  }, [])
  return (
    <time title={now.toLocaleDateString(undefined, { dateStyle: 'full' })}>
      {now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
    </time>
  )
}

export default function Desktop() {
  const [popup, setPopup] = useState<'start' | 'language' | 'volume' | ''>('')
  const dismiss = useCallback(() => setPopup(''), [])
  const { area, frames, active, project, launch, hide, focus, toggleMax, move, reset } = useWindows(dismiss)
  const [language, setLanguage] = useState<Language>(() => getPreference('desktopLanguage') === 'BN' ? 'BN' : 'EN')
  const [volume, setVolume] = useState(70)
  const [muted, setMuted] = useState(false)
  const [mode, setMode] = useState<'boot' | 'desktop' | 'off' | 'saver'>('boot')
  const booting = mode === 'boot'
  const bn = language === 'BN'
  const name = (id: AppId) => appName(id, language)
  const done = useCallback(() => setMode('desktop'), [])

  function changeLanguage(next: Language) {
    setPreference('desktopLanguage', next)
    setLanguage(next)
    dismiss()
  }

  function power(restart: boolean) {
    reset(restart)
    setMode(restart ? 'boot' : 'off')
  }

  useEffect(() => {
    document.title =
      (active === 'project' ? projects[project].title : active ? titles[active] : 'Pulse OS') +
      ' — ' +
      profile.name
    if (active && mode === 'desktop')
      document.getElementById('frame-' + active)?.focus({ preventScroll: true })
  }, [active, mode, project])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (mode === 'off') return power(true)
      if (mode === 'saver') return done()
      if (mode !== 'desktop' || e.defaultPrevented) return
      if (e.key === 'Escape') {
        if (popup) dismiss()
        else if (active) hide(active, true)
      } else if (e.ctrlKey && e.key === 'Enter') {
        setPopup('start')
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const selectProject = (i: number) => launch('project', i)
  const toggle = (id: typeof popup) => setPopup(popup === id ? '' : id)
  return (
    <>
      <main
        className={booting ? 'desktop booting' : 'desktop'}
        ref={area}
        onPointerDown={dismiss}
        aria-label="Desktop"
        inert={mode !== 'desktop'}
      >
        <Wallpaper booting={booting} paused={mode === 'off' || mode === 'saver'} />
        <Shortcuts name={name} open={launch} />
        {frames.map((f) => {
          const { id, left, top, width, height, minimized, maximized } = f
          const fixed = isDialog(id),
            canSize = !fixed && id !== 'winamp'
          const title =
            id === 'project' ? projects[project].title + ' - Portfolio' : bn ? name(id) : label(id)
          return (
            <section
              key={id}
              role="dialog"
              id={'frame-' + id}
              tabIndex={-1}
              aria-label={title}
              className={
                'frame ' +
                (active === id ? 'active ' : '') +
                (maximized ? 'max ' : '') +
                (canSize ? 'sizable' : 'fixedFrame')
              }
              style={{ left, top, width, height, zIndex: f.z, display: minimized ? 'none' : undefined }}
              onPointerDownCapture={() => focus(f)}
              onFocus={() => focus(f)}
            >
              <header
                className="bar"
                onPointerDown={(e) => move(e, f)}
                onDoubleClick={(e) => {
                  if (!(e.target as Element).closest('button')) toggleMax(f)
                }}
              >
                <Icon name={id} />
                <strong>{title}</strong>
                {!fixed && (
                  <button aria-label="Minimize" title="Minimize" className="min" onClick={() => hide(id)} />
                )}
                {canSize && (
                  <button
                    aria-label={maximized ? 'Restore' : 'Maximize'}
                    title={maximized ? 'Restore' : 'Maximize'}
                    className="expand"
                    onClick={() => toggleMax(f)}
                  />
                )}
                <button aria-label="Close" title="Close" className="close" onClick={() => hide(id, true)} />
              </header>
              <div className="frameBody">
                {id === 'home' ? (
                  <Home open={launch} />
                ) : id === 'work' ? (
                  <Explorer open={launch} selectProject={selectProject} />
                ) : id === 'project' ? (
                  <Project index={project} key={project} selectProject={selectProject} open={launch} />
                ) : id === 'winamp' ? (
                  <AudioPlayer
                    volume={muted ? 0 : volume}
                    setVolume={(v) => {
                      setMuted(false)
                      setVolume(v)
                    }}
                  />
                ) : id === 'arcade' ? (
                  <Arcade active={active === id && mode === 'desktop'} />
                ) : (
                  <Personal id={id} open={launch} close={() => hide(id, true)} power={power} />
                )}
              </div>
              {canSize && !maximized && <div className="grip" onPointerDown={(e) => move(e, f, true)} />}
            </section>
          )
        })}
      </main>
      <footer className="taskbar" inert={mode !== 'desktop'}>
        <button className="start" aria-expanded={popup === 'start'} onClick={() => toggle('start')}>
          <Icon name="pulse" size={21} />
          {bn ? 'শুরু' : 'start'}
        </button>
        <div className="tasks">
          {frames
            .filter((f) => !isDialog(f.id))
            .map((f) => (
              <button
                key={f.id}
                title={name(f.id)}
                className={active === f.id ? 'current' : ''}
                onClick={() => {
                  dismiss()
                  active === f.id ? hide(f.id) : launch(f.id)
                }}
              >
                <Icon name={f.id} />
                <span>{f.id === 'project' ? projects[project].title : name(f.id)}</span>
              </button>
            ))}
        </div>
        <div className="tray">
          <button className="lang" aria-label="Desktop language" onClick={() => toggle('language')}>
            {language}
          </button>
          <button className="speaker" aria-label="Volume" onClick={() => toggle('volume')}>
            <Icon name="speaker" size={19} />
            {(muted || !volume) && <b>×</b>}
          </button>
          <Clock />
        </div>
        {popup === 'start' && (
          <StartMenu
            language={language}
            onChange={changeLanguage}
            name={name}
            launch={launch}
            onSaver={() => {
              dismiss()
              setMode('saver')
            }}
          />
        )}
        {popup === 'language' && <div className="languagePopup"><LanguagePanel language={language} onChange={changeLanguage} /></div>}
        {popup === 'volume' && (
          <div className="volumePopup">
            Volume
            <input
              type="range"
              aria-label="Set volume"
              min="0"
              max="100"
              value={volume}
              onChange={(e) => {
                setVolume(+e.target.value)
                setMuted(false)
              }}
            />
            <label>
              <input type="checkbox" checked={muted} onChange={() => setMuted(!muted)} />
              Mute
            </label>
          </div>
        )}
      </footer>
      {booting && <Boot onDone={done} />}
      {mode === 'saver' && <Screensaver exit={done} />}
      {mode === 'off' && (
        <button className="powerOff" onClick={() => power(true)}>
          It's now safe to turn off your computer.<small>Click or press a key to start again</small>
        </button>
      )}
    </>
  )
}
