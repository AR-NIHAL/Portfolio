import { useState } from 'react'
import { profile, experience, education, skills } from './data'
import Icon from './Icon'
import type { Launch } from './windows'
import './personal.css'

const resumeFilename = profile.name.replaceAll(' ', '-') + '-Resume.pdf'

export function Status({ id, children }: { id: 'home' | 'about'; children: string }) {
  return (
    <div className="status">
      <span>
        <Icon name={id} />
        {id === 'about' ? 'About Me' : 'Home'}
      </span>
      <span>{children}</span>
    </div>
  )
}
export function Identity() {
  return (
    <div className="identity">
      <div className="avatar" />
      <div>
        <b>{profile.name}</b>
        <br />
        {profile.role}, {profile.country}
      </div>
    </div>
  )
}
export function Socials() {
  return (
    <div className="socials">
      {profile.links.map((link) => (
        <a key={link.name} href={link.url} target="_blank" rel="noreferrer">
          <b aria-hidden="true" className={link.name === 'GitHub' ? 'githubBadge' : undefined}>
            {link.badge}
          </b>
          {link.name}
        </a>
      ))}
    </div>
  )
}
const subjects = [
  'Software implementation',
  'Deployment and configuration',
  'Technical support',
  'Android development',
  'Full-time role',
  'Other',
]
export function Inquiry() {
  const [hint, setHint] = useState('')
  const [from, setFrom] = useState('')
  const [subject, setSubject] = useState(subjects[0])
  const [body, setBody] = useState('')
  return (
    <form
      className="inquiry"
      onSubmit={(e) => {
        e.preventDefault()
        if (!body.trim()) return setHint('Add a short project description first.')
        setHint('Continue in your email app, or write to ' + profile.email)
        location.href =
          'mailto:' +
          profile.email +
          '?subject=' +
          encodeURIComponent('Project inquiry - ' + subject) +
          '&body=' +
          encodeURIComponent(body + '\n\nReply to ' + from)
      }}
    >
      <label>
        From
        <input
          type="email"
          placeholder="you@company.com"
          required
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
      </label>
      <label>
        Subject
        <select value={subject} onChange={(e) => setSubject(e.target.value)}>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <textarea
        aria-label="Project brief"
        placeholder="Tell me about your software, the support you need or a role you have in mind."
        maxLength={1400}
        required
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div>
        <button className="xpButton">
          <Icon name="contact" /> Send project inquiry
        </button>
        <span role="status">{hint || 'Opens a draft in your email app.'}</span>
      </div>
    </form>
  )
}
function ContactDetails() {
  const [message, setMessage] = useState('Copy email')
  return (
    <div className="copyEmail">
      <div className="contactDetails">
        <span>Email</span>
        <a href={'mailto:' + profile.email}>{profile.email}</a>
        <span>Phone</span>
        <a href={'tel:' + profile.phone.replace(/^0/, '+880')}>{profile.phone}</a>
      </div>
      <button
        className="xpButton"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(profile.email)
            setMessage('Copied!')
          } catch {
            setMessage('Select the address to copy')
          }
          setTimeout(() => setMessage('Copy email'), 2600)
        }}
      >
        {message}
      </button>
    </div>
  )
}

export function Personal({
  id,
  open,
  close,
  power,
}: {
  id: 'about' | 'contact' | 'network' | 'trash' | 'info' | 'resume' | 'shutdown'
  open: Launch
  close: () => void
  power: (restart: boolean) => void
}) {
  const [primary, setPrimary] = useState(true)
  switch (id) {
    case 'about':
      return (
        <div className="profileApp">
          <div className="scrollXP profilePage">
            <div className="identity">
              <div className="avatar" />
              <div>
                <h1>{profile.name}</h1>
                {profile.role}
              </div>
            </div>
            <div className="facts">
              <div>
                Experience<p>Since {profile.since}</p>
              </div>
              <div>
                Degree<p>{education[0][1]}</p>
              </div>
              <div>
                Based in<p>{profile.location}</p>
              </div>
            </div>
            <p>{profile.bio}</p>
            <div className="actions">
              <a download={resumeFilename} href={profile.resume} className="gloss red">
                <Icon name="resume" />
                Download resume
              </a>
              <button className="gloss" onClick={() => open('work')}>
                <Icon name="work" />
                View selected work
              </button>
            </div>
            <section>
              <h2>Experience</h2>
              {experience.map(([date, role, company, text]) => (
                <article key={[date, role, company].join('|')}>
                  <small>{date}</small>
                  <b>{role}</b>
                  <div className="organization">{company}</div>
                  <p>{text}</p>
                </article>
              ))}
            </section>
            <section>
              <h2>Tools &amp; skills</h2>
              {skills.map(([heading, description]) => (
                <article key={heading}>
                  <b>{heading}</b>
                  <p>{description}</p>
                </article>
              ))}
            </section>
            <section>
              <h2>Education</h2>
              {education.map(([date, degree, school, location]) => (
                <article key={[date, degree, school].join('|')}>
                  <small>{date}</small>
                  <b>{degree}</b>
                  <div className="organization">{school}</div>
                  <p>{location}</p>
                </article>
              ))}
            </section>
            <Socials />
            <button className="gloss red" onClick={() => open('contact')}>
              Get in touch
            </button>
          </div>
          <Status id="about">{profile.availability}</Status>
        </div>
      )
    case 'contact':
      return (
        <div className="contactApp">
          <ContactDetails />
          <Inquiry />
          <Socials />
        </div>
      )
    case 'network':
      return (
        <div className="networkApp">
          <h2>Network connections</h2>
          <p>Find {profile.name} online</p>
          <Socials />
          <hr />
          <ContactDetails />
        </div>
      )
    case 'trash':
      return (
        <div className="recycleApp">
          <div className="recycleHeader">
            Address &nbsp;{' '}
            <span>
              <Icon name="trash" /> Recycle Bin
            </span>
          </div>
          <div>
            <Icon name="trash" size={54} />
            This folder is empty.
          </div>
          <footer>0 objects</footer>
        </div>
      )
    case 'info':
      return (
        <div className="systemDialog">
          <div>
            <Icon name="pulse" size={40} />
            <div>
              <b>Pulse OS · Personal Edition</b>
              <p>
                A portfolio by {profile.name}, inspired by{' '}
                <a target="_blank" rel="noreferrer" href="https://iqbalsurya.com/">
                  Iqbal Surya’s desktop
                </a>
                .
              </p>
              <p className="desktopHelp">
                Drag a title bar to move a window. Double-click to maximize it. Press Esc to close it.
              </p>
              <p className="mobileHelp">
                Tap an icon to open it. Use the title bar to minimize or close it. Swipe the wallpaper for ripples.
              </p>
            </div>
          </div>
          <footer>
            <button className="xpButton" onClick={close}>
              OK
            </button>
          </footer>
        </div>
      )
    case 'resume':
    case 'shutdown': {
      const pdf = id === 'resume'
      return (
        <div className="systemDialog">
          <div>
            <Icon name={id} size={33} />
            <div>
              {pdf ? (
                <>
                  <b className="resumeFile">{resumeFilename}</b>
                  <p>{profile.role}</p>
                </>
              ) : (
                'What do you want the computer to do?'
              )}
            </div>
          </div>
          {pdf && 'Open it in a new tab or download a copy.'}
          <label>
            <input type="radio" name={id + '-action'} checked={primary} onChange={() => setPrimary(true)} />
            {pdf ? 'Open PDF' : 'Shut down'}
          </label>
          <label>
            <input type="radio" name={id + '-action'} checked={!primary} onChange={() => setPrimary(false)} />
            {pdf ? 'Download PDF' : 'Restart'}
          </label>
          <footer>
            {pdf ? (
              <a
                className="xpButton"
                href={profile.resume}
                download={!primary ? resumeFilename : undefined}
                target={primary ? '_blank' : undefined}
                rel="noreferrer"
                onClick={close}
              >
                OK
              </a>
            ) : (
              <button className="xpButton" onClick={() => power(!primary)}>
                OK
              </button>
            )}
            <button className="xpButton" onClick={close}>
              Cancel
            </button>
          </footer>
        </div>
      )
    }
  }
}
