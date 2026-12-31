import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import Icon from './Icon'
import { projects } from './data'
import './explorer.css'

type FolderProps = {
  open: (id: 'about' | 'resume' | 'contact') => void
  selectProject: (index: number) => void
}

const columns = { title: 'Name', type: 'Type', year: 'Period' } as const
type Column = keyof typeof columns
const views = ['Thumbnails', 'Details'] as const

function FolderIcon({ name }: { name: 'Up' | 'Thumbnails' | 'Details' | 'Help' }) {
  return (
    <svg
      aria-hidden="true"
      width={name === 'Help' ? 16 : 24}
      height={name === 'Help' ? 16 : 24}
      viewBox="0 0 24 24"
      fill="#b68be3"
      stroke="#111"
      strokeWidth="2"
      strokeLinejoin="round"
    >
      {name === 'Up' && <path d="M12 23V2M1 13 12 2l11 11" fill="none" stroke="#898879" />}
      {name === 'Thumbnails' && (
        <>
          <rect x="2" y="2" width="8" height="8" rx="1" />
          <rect x="14" y="2" width="8" height="8" rx="1" />
          <rect x="2" y="14" width="8" height="8" rx="1" />
          <rect x="14" y="14" width="8" height="8" rx="1" />
        </>
      )}
      {name === 'Details' && (
        <>
          <path d="M2 5h3M2 12h3M2 19h3" strokeWidth="3" />
          <path d="M9 5h14M9 12h14M9 19h14" stroke="#b68be3" strokeWidth="3" />
          <path d="M8 5h14M8 12h14M8 19h14" strokeWidth="1.5" />
        </>
      )}
      {name === 'Help' && (
        <>
          <circle cx="12" cy="12" r="10" fill="#62a8f9" strokeWidth="1.4" />
          <path d="M9 9c0-5 8-5 6 0-.4 2-3 2-3 5m0 2v2" fill="none" />
        </>
      )}
    </svg>
  )
}

export default function Explorer({ open, selectProject }: FolderProps) {
  const [selected, setSelected] = useState(0)
  const [view, setView] = useState<(typeof views)[number]>('Thumbnails')
  const [sort, setSort] = useState<{ key: Column; ascending: boolean } | null>(null)
  const [menu, setMenu] = useState<string | null>(null)
  const menuBar = useRef<HTMLDivElement>(null)
  const listing = useRef<HTMLDivElement>(null)
  // WebKit can deliver a touch as a MouseEvent on click. Remember its
  // pointer source, but wait for the click so a scrolling gesture stays safe.
  const touchTarget = useRef<number | null>(null)
  const project = projects[selected]
  const openLabel = project.type === 'Implementation' ? 'Open details' : 'Open project'
  const tiles = view === 'Thumbnails'
  const order = projects.map((_, index) => index)
  if (sort) {
    order.sort((a, b) => {
      const difference = projects[a][sort.key].localeCompare(projects[b][sort.key])
      return sort.ascending ? difference : -difference
    })
  }

  useEffect(() => {
    if (!menu) return
    const dismiss = (event: PointerEvent) => {
      if (!menuBar.current?.contains(event.target as Node)) setMenu(null)
    }
    document.addEventListener('pointerdown', dismiss, true)
    return () => document.removeEventListener('pointerdown', dismiss, true)
  }, [menu])

  function handleKeys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Enter') {
      event.preventDefault()
      selectProject(index)
      return
    }
    const items = listing.current?.querySelectorAll<HTMLButtonElement>('.folder-item')
    if (!items?.length) return
    // Infer the current number of columns after a resize or a view switch.
    const rowSize = Array.from(items).filter((item) => item.offsetTop === items[0].offsetTop).length
    const position = order.indexOf(index)
    const next: Record<string, number> = {
      ArrowLeft: position - 1,
      ArrowRight: position + 1,
      ArrowUp: position - rowSize,
      ArrowDown: position + rowSize,
      Home: 0,
      End: order.length - 1,
    }
    if (!(event.key in next)) return
    event.preventDefault()
    if (items[next[event.key]]) {
      items[next[event.key]].focus()
      setSelected(order[next[event.key]])
    }
  }

  const menus = {
    File: [
      { label: openLabel, action: () => selectProject(selected) },
      { label: 'Ask about this work', action: () => open('contact') },
      { label: 'Resume.pdf', action: () => open('resume') },
    ],
    View: views.map((label) => ({ label, action: () => setView(label) })),
    Help: [
      { label: 'Using Portfolio', action: () => setMenu('Guide') },
      { label: 'About Me', action: () => open('about') },
    ],
  }

  return (
    <div className="xp-folder">
      <div
        className="folder-menu"
        ref={menuBar}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && menu) {
            event.stopPropagation()
            menuBar.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]')?.focus()
            setMenu(null)
          }
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setMenu(null)
        }}
      >
        {Object.entries(menus).map(([name, choices]) => {
          const expanded = menu === name || (name === 'Help' && menu === 'Guide')
          return (
            <div
              className="folder-menu-item"
              key={name}
              onPointerEnter={(event) => {
                if (menu && !expanded && event.pointerType === 'mouse') setMenu(name)
              }}
            >
              <button aria-expanded={expanded} onClick={() => setMenu(expanded ? null : name)}>
                <u>{name[0]}</u>
                {name.slice(1)}
              </button>
              {expanded && (
                <div className="folder-popup">
                  {menu === 'Guide' ? (
                    <div className="folder-guide">
                      <strong>Using Portfolio</strong>
                      <p>Click an item to see its details. Double-click, tap or press Enter to open it.</p>
                      <p>Use the arrow keys to browse. In Details view, click a column heading to sort.</p>
                      <button autoFocus onClick={() => setMenu(null)}>
                        OK
                      </button>
                    </div>
                  ) : (
                    choices.map((choice) => (
                      <button
                        key={choice.label}
                        onClick={() => {
                          setMenu(null)
                          choice.action()
                        }}
                      >
                        <span aria-hidden="true">{view === choice.label && '✓'}</span> {choice.label}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="folder-toolbar" role="group" aria-label="Portfolio view">
        <button disabled>
          <FolderIcon name="Up" />
          Up
        </button>
        <span />
        {views.map((label) => (
          <button key={label} aria-pressed={view === label} onClick={() => setView(label)}>
            <FolderIcon name={label} />
            {label}
          </button>
        ))}
      </div>
      <div className="folder-address">
        Address{' '}
        <span>
          <Icon name="folder" size={16} />
          C:\My Documents\Portfolio
        </span>
      </div>
      <div className="folder-body">
        <aside className="folder-side scrollXP">
          <details open>
            <summary>Portfolio actions</summary>
            <div>
              <button onClick={() => selectProject(selected)}>
                <Icon name="play" size={16} />
                {openLabel}
              </button>
              <button onClick={() => open('contact')}>
                <FolderIcon name="Help" />
                Ask me about {project.title}
              </button>
            </div>
          </details>
          <details open>
            <summary>Other Places</summary>
            <div>
              <button onClick={() => open('about')}>
                <Icon name="about" size={16} />
                About Me
              </button>
              <button onClick={() => open('resume')}>
                <Icon name="resume" size={16} />
                Resume.pdf
              </button>
              <button onClick={() => open('contact')}>
                <Icon name="contact" size={16} />
                Contact
              </button>
            </div>
          </details>
          <details open>
            <summary>Details</summary>
            <div aria-live="polite">
              <strong>{project.title}</strong>
              <div className="folder-subtle">{project.type} · {project.category}</div>
              <p>{project.description}</p>
              <span className="folder-subtle">{project.context}</span>
            </div>
          </details>
        </aside>
        <div
          ref={listing}
          className={tiles ? 'folder-thumbnails scrollXP' : 'folder-rows scrollXP'}
          role="group"
          aria-label="Projects"
        >
          {!tiles && (
            <div className="folder-columns">
              {(Object.keys(columns) as Column[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setSort({ key, ascending: sort?.key !== key || !sort.ascending })}
                >
                  {columns[key]} {sort?.key === key && (sort.ascending ? '▲' : '▼')}
                </button>
              ))}
            </div>
          )}
          {order.map((index) => {
            const item = projects[index]
            return (
              <button
                key={item.id}
                className="folder-item"
                aria-pressed={index === selected}
                title={'Open ' + item.title}
                onPointerDown={(event) => {
                  touchTarget.current = event.pointerType === 'touch' ? index : null
                }}
                onPointerCancel={() => {
                  touchTarget.current = null
                }}
                onTouchStart={() => {
                  touchTarget.current = index
                }}
                onKeyDown={(event) => handleKeys(event, index)}
                onClick={(event) => {
                  const touch =
                    touchTarget.current === index ||
                    (event.nativeEvent as PointerEvent).pointerType === 'touch'
                  touchTarget.current = null
                  setSelected(index)
                  if (touch) selectProject(index)
                  else event.currentTarget.focus({ preventScroll: true })
                }}
                onDoubleClick={() => selectProject(index)}
              >
                <span className="folder-project-name">
                  <span className="folder-preview">
                    <img alt="" src={item.image} draggable="false" />
                  </span>
                  <span className="folder-label">{item.title}</span>
                </span>
                {!tiles && (
                  <>
                    <span>{item.type}</span>
                    <span>{item.year}</span>
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>
      <div className="folder-mobile-action">
        <b>{project.title}</b>
        <button onClick={() => selectProject(selected)}>
          <Icon name="play" size={16} />
          {openLabel}
        </button>
      </div>
      <footer className="folder-status">
        <span>{projects.length} object(s)</span>
        <span>Portfolio</span>
        <span>
          <Icon name="pc" size={16} /> My Computer
        </span>
      </footer>
    </div>
  )
}
