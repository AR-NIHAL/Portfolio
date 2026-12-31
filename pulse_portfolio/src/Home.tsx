import { useEffect, useRef, useState } from 'react'
import { profile, projects, figures, letter, tools, gallery, experience, education, steps, services } from './data'
import { getPreference, setPreference } from './preferences'
import type { Launch } from './windows'
import Icon from './Icon'
import { Identity, Inquiry, Socials, Status } from './Personal'
import './home.css'

const count = (i: number) => String(i + 1).padStart(2, '0')
function PortraitTV() {
  const [channel, setChannel] = useState(0)
  const [on, setOn] = useState(true)
  const [time, setTime] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 15000)
    return () => clearInterval(id)
  }, [])
  const change = (d: number) => {
    setChannel((v) => (v + d + projects.length + 1) % (projects.length + 1))
    setOn(true)
  }
  const project = projects[channel - 1]
  return (
    <div className="tvPanel">
      {[0, 1, 2, 3].map((i) => (
        <i className="screw" key={i} />
      ))}
      <div className="tvHousing">
        <div className="tvBevel">
          <div className={'tvGlass' + (on ? '' : ' blank')}>
            <img
              src={project?.image ?? profile.tvPhoto}
              alt={project?.title ?? profile.tvAlt}
            />
            <div className="tvCaption">
              <span>Now Showing</span>
              <b>{project?.title ?? profile.name}</b>
              {project?.category ?? profile.role + ' · ' + profile.country}
              <div>
                <div className="progressLine">
                  <i />
                </div>
                {time.toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZone: profile.timeZone,
                  timeZoneName: 'short',
                })}
              </div>
            </div>
          </div>
        </div>
        <div className="tvKeys">
          <i />
          <span />
          <div>
            <button
              aria-label="First channel"
              onClick={() => {
                setChannel(0)
                setOn(true)
              }}
            >
              Ⅰ
            </button>
            <button aria-label="Previous channel" onClick={() => change(-1)}>
              ◀
            </button>
            <button aria-label="Next channel" onClick={() => change(1)}>
              ▶
            </button>
            <button
              aria-label="Last channel"
              onClick={() => {
                setChannel(projects.length)
                setOn(true)
              }}
            >
              Ⅱ
            </button>
          </div>
          <em className={on ? 'lit' : ''} />
          <button className="tvPower" aria-label="TV power" aria-pressed={on} onClick={() => setOn(!on)}>
            ⏻
          </button>
        </div>
      </div>
    </div>
  )
}

function Gallery() {
  const [detail, setDetail] = useState(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const next = (direction: number) =>
    setDetail((d) => (d + gallery.length + direction) % gallery.length)
  return (
    <>
      <div className="shots">
        {gallery.map(([title, image], i) => (
          <button
            key={title}
            onClick={() => {
              setDetail(i)
              dialog.current?.showModal()
            }}
          >
            <img loading="lazy" src={image} alt={title} />
            <span>{title}</span>
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="lightbox"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') e.stopPropagation()
          if (e.key === 'ArrowLeft') next(-1)
          if (e.key === 'ArrowRight') next(1)
        }}
      >
        <img src={gallery[detail][1]} alt={gallery[detail][0]} />
        <footer>
          <button aria-label="Previous illustration" onClick={() => next(-1)}>
            ‹
          </button>
          {gallery[detail][0]}
          <button aria-label="Next illustration" onClick={() => next(1)}>
            ›
          </button>
          <button aria-label="Close image" onClick={() => dialog.current?.close()}>
            ×
          </button>
        </footer>
      </dialog>
    </>
  )
}

function WorkHistory() {
  const [current, setCurrent] = useState(0)
  const [service, setService] = useState(0)
  const carousel = useRef<HTMLDivElement>(null)
  const scroll = (dir: number) => {
    const el = carousel.current!
    const next = el.scrollLeft + dir * el.firstElementChild!.clientWidth
    el.scrollTo({
      left:
        next >= el.scrollWidth - el.clientWidth + el.firstElementChild!.clientWidth / 2
          ? 0
          : next < 0
            ? el.scrollWidth
            : next,
      behavior: 'smooth',
    })
  }
  return (
    <>
      <section className="broadcastSection cream">
        <div className="wrap">
          <div className="quoteHeader">
            <h2>My background</h2>
            <div>
              <button aria-label="Previous entry" onClick={() => scroll(-1)}>
                ‹
              </button>
              <button aria-label="Next entry" onClick={() => scroll(1)}>
                ›
              </button>
            </div>
          </div>
          <div className="timeline" ref={carousel}>
            {[...experience, ...education].map(([date, role, place, description]) => (
              <article key={[date, role, place].join('|')}>
                <small>{date}</small>
                <h3>{role}</h3>
                <b>{place}</b>
                <p>{description}</p>
              </article>
            ))}
          </div>
          <hr />
          <h2>How I handle an implementation</h2>
          <div className="process">
            <div className="miniTV">
              <div className="note">
                <b>
                  <Icon name="file" /> {steps[current][0]}.txt - Notepad
                </b>
                <div>File　 Edit　 Format　 View　 Help</div>
                <pre key={current}>
                  {steps[current][1]}
                  <i />
                </pre>
              </div>
            </div>
            <div className="steps">
              {steps.map(([title], i) => (
                <button key={title} aria-pressed={i === current} onClick={() => setCurrent(i)}>
                  {count(i)} &nbsp; {title}
                </button>
              ))}
            </div>
            <p>{steps[current][2]}</p>
          </div>
        </div>
      </section>
      <section className="broadcastSection blue help">
        <div className="wrap">
          <h2>What I can help with</h2>
          <div className="services">
            <div>
              {services.map(([s], i) => (
                <button
                  key={s}
                  onClick={() => setService(i)}
                  onMouseEnter={() => setService(i)}
                  onFocus={() => setService(i)}
                  aria-pressed={service === i}
                >
                  <small>{count(i)}</small>
                  {s}
                </button>
              ))}
            </div>
            <div className="previewTV">
              <img loading="lazy" src={services[service][1]} alt={services[service][0] + ' preview'} />
              <div>
                ⠿⠿⠿<span>▰ ◂ ▸ ▰</span>
                <i />⏻
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

export default function Home({ open }: { open: Launch }) {
  const scroller = useRef<HTMLDivElement>(null)
  const [show, setShow] = useState(() => getPreference('showHome') !== 'no')
  return (
    <div className="homeApp">
      <div className="scrollXP homeScroll" ref={scroller}>
        <section className="hero metal">
          <h1>{profile.name}</h1>
          <strong className="heroRole">{profile.role}</strong>
          <p>{profile.bio}</p>
          <div className="primaryActions">
            <button className="gloss red" onClick={() => open('contact')}>
              <i />
              Start a project
            </button>
            <button className="gloss" onClick={() => open('work')}>
              <Icon name="play" />
              View the work
            </button>
          </div>
          <PortraitTV />
        </section>
        <section className="broadcastSection cream">
          <div className="wrap">
            <div className="figures">
              {figures.map(([value, text]) => (
                <span key={text}>
                  <b>{value}</b>
                  {text}
                </span>
              ))}
            </div>
            <h2>About me</h2>
            {letter.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <button className="byline" onClick={() => open('about')}>
              <Identity />
            </button>
          </div>
        </section>
        <section className="broadcastSection blue lineup">
          <div className="wrap">
            <h2>Projects and implementation work</h2>
            {projects.map((p, i) => (
              <button key={p.id} className="feature" onClick={() => open('project', i)}>
                <img loading="lazy" src={p.image} alt={p.title} />
                <span>
                  <small>
                    {p.type} &nbsp; ── <em>{count(i)} / {count(projects.length - 1)}</em>
                  </small>
                  <b>{p.title}</b>
                  {p.description}
                  <span>
                    <i>{p.category}</i>
                    <i>{p.year}</i>
                  </span>
                </span>
              </button>
            ))}
            <h3>Areas of work</h3>
            <Gallery />
            <h3>Tools I use</h3>
            <div className="clientGrid">
              {tools.map((tool, i) => (
                <div key={tool}>
                  <small>CH {count(i)}</small>
                  {tool}
                </div>
              ))}
            </div>
          </div>
        </section>
        <WorkHistory />
        <section className="broadcastSection metal homeContact">
          <div className="wrap">
            <h2>Start a project</h2>
            <p>
              Tell me about your application, the setup you’re using and where you need help.
            </p>
            <div className="mailWindow">
              <strong>
                <Icon name="contact" /> Project Inquiry
              </strong>
              <Inquiry />
            </div>
            <Socials />
            <hr />
            <footer>
              <label>
                <input
                  type="checkbox"
                  checked={show}
                  onChange={() => {
                    setPreference('showHome', show ? 'no' : 'yes')
                    setShow(!show)
                  }}
                />
                Show Home each time the portfolio starts
              </label>
              <button onClick={() => scroller.current?.scrollTo({ top: 0, behavior: 'smooth' })}>
                ⬆ &nbsp;Back to the top
              </button>
            </footer>
          </div>
        </section>
      </div>
      <Status id="home">{profile.availability}</Status>
    </div>
  )
}
