import { useState, type ReactNode } from 'react'
import Icon from './Icon'
import { profile } from './data'
import { startApps, type AppId, type Language, type Launch } from './windows'

type LanguageProps = { language: Language; onChange: (language: Language) => void }

export function LanguagePanel({ language, onChange }: LanguageProps) {
  return (
    <div className="menuChoices">
      <small>Desktop language</small>
      {(['EN', 'BN'] as const).map((l) => (
        <button key={l} onClick={() => onChange(l)}>
          {l === language ? '●' : '○'} {l === 'EN' ? 'English' : 'বাংলা'}
        </button>
      ))}
    </div>
  )
}

type MenuProps = LanguageProps & {
  launch: Launch
  name: (id: AppId) => string
  onSaver: () => void
}

export default function StartMenu({ language, onChange, launch, name, onSaver }: MenuProps) {
  const [sub, setSub] = useState('')
  const bn = language === 'BN'
  const menuButton = (id: AppId) => (
    <button key={id} onMouseEnter={() => setSub('')} onClick={() => launch(id)}>
      <Icon name={id} size={24} />
      {id === 'resume' && !bn ? 'Resume' : name(id)}
    </button>
  )
  function nested(label: string, icon: string, content: ReactNode) {
    return (
      <div className="nest" onMouseEnter={() => setSub(icon)}>
        <button aria-expanded={sub === icon} onClick={() => setSub(icon)} onFocus={() => setSub(icon)}>
          <Icon name={icon} size={23} />
          {label}
          <span>▸</span>
        </button>
        {sub === icon && <div className="nested">{content}</div>}
      </div>
    )
  }
  return (
    <div className="startMenu">
      <header>
        <div className="avatar" />
        {profile.name}
      </header>
      <div className="startGrid">
        <div>
          {startApps.map(menuButton)}
          {nested(
            bn ? 'আনুষঙ্গিক' : 'Accessories',
            'accessories',
            <>
              {menuButton('arcade')}
              <button onClick={onSaver}>
                <Icon name="pulse" />
                Screen Saver XP
              </button>
              {menuButton('winamp')}
            </>,
          )}
        </div>
        <div>
          {nested(
            name('network'),
            'network',
            <>
              {menuButton('network')}
              {profile.links.map((l) => (
                <a key={l.name} target="_blank" rel="noreferrer" href={l.url}>
                  {l.name} ↗
                </a>
              ))}
            </>,
          )}
          {nested(bn ? 'ভাষা' : 'Language', 'file', <LanguagePanel language={language} onChange={onChange} />)}
          <hr />
          {menuButton('info')}
        </div>
      </div>
      <footer>
        <button onClick={() => launch('shutdown')}>
          <Icon name="shutdown" size={24} />
          {name('shutdown')}...
        </button>
      </footer>
    </div>
  )
}
