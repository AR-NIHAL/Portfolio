import { useEffect, useRef, useState } from 'react'
import { projects } from './data'
import './explorer.css'

type ProjectProps = {
  index: number
  selectProject: (index: number) => void
  open: (id: 'contact') => void
}

const chapters = ['Intro', 'Overview', 'Workflow', 'Tools']
const number = (value: number) => String(value + 1).padStart(2, '0')

export default function Project({ index: requested, open, selectProject }: ProjectProps) {
  const index = Number.isInteger(requested) && projects[requested] ? requested : 0
  const project = projects[index]
  const implementation = project.type === 'Implementation'
  const body = useRef<HTMLDivElement>(null)
  const destination = useRef<{ chapter: number; top: number } | null>(null)
  const [reading, setReading] = useState(0)
  const next = (index + 1) % projects.length

  useEffect(() => {
    const scroller = body.current!
    destination.current = null
    scroller.scrollTop = 0
    function updateChapter() {
      // Several short sections can share the last scroll position on a phone.
      const target = destination.current
      if (target && Math.abs(target.top - scroller.scrollTop) < 2) {
        setReading(target.chapter)
        destination.current = null
        return
      }
      const probe = scroller.scrollTop + scroller.clientHeight * 0.3
      const current = Array.from(scroller.children).filter(
        (section) => (section as HTMLElement).offsetTop <= probe,
      )
      const end = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      setReading(end ? chapters.length - 1 : Math.max(0, current.length - 1))
    }
    const observer = new ResizeObserver(updateChapter)
    observer.observe(scroller)
    scroller.addEventListener('scroll', updateChapter)
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', updateChapter)
    }
  }, [index])

  function jumpTo(chapter: number) {
    const scroller = body.current!
    const section = scroller.children[chapter] as HTMLElement
    const top = Math.min(section.offsetTop, scroller.scrollHeight - scroller.clientHeight)
    destination.current = { chapter, top }
    if (Math.abs(top - scroller.scrollTop) < 2) setReading(chapter)
    scroller.scrollTo({
      top,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  return (
    <div className="xp-program">
      <div
        className="program-scroll scrollXP"
        ref={body}
        tabIndex={0}
        aria-label={project.title + ' ' + project.type.toLowerCase()}
      >
        <section>
          <h1>
            <i />
            {project.title}
          </h1>
          <dl>
            <dt>Type</dt>
            <dd>{implementation ? 'Software implementation' : 'Personal project'}</dd>
            <dt>Category</dt>
            <dd>{project.category}</dd>
            <dt>{implementation ? 'Employer' : 'Date'}</dt>
            <dd>{project.context}</dd>
            {project.url && (
              <>
                <dt>Source</dt>
                <dd>
                  <a href={project.url} target="_blank" rel="noreferrer">
                    View on GitHub <span aria-hidden="true">↗</span>
                  </a>
                </dd>
              </>
            )}
          </dl>
          <div className="program-poster">
            <img src={project.image} alt={project.title + ' cover'} />
            <span>CH {number(index)}</span>
          </div>
        </section>
        <section>
          <h2>{implementation ? 'Implementation work' : 'Project overview'}</h2>
          <p>{project.description}</p>
          <p>{project.detail}</p>
        </section>
        <section>
          <h2>Workflow</h2>
          <figure>
            <figcaption>
              <i />
              {implementation ? 'My role at ' + project.employer : project.title}
            </figcaption>
            <ol className="program-flow">
              {project.workflow.map(([step, text], i) => (
                <li key={step}>
                  <span>{number(i)}</span>
                  <strong>{step}</strong>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </figure>
        </section>
        <section>
          <h2>{implementation ? 'Tools and skills' : 'Technologies'}</h2>
          <ul className="program-tools">
            {project.tech.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
          <div className="program-buttons">
            <button onClick={() => open('contact')}>Get in touch</button>
            <button onClick={() => selectProject(next)}>Next · {projects[next].title} →</button>
          </div>
        </section>
      </div>
      <div className="program-reading">
        <span>Now reading</span>
        <strong>
          {number(reading)}　{chapters[reading]}
        </strong>
        <nav aria-label="Project sections">
          {chapters.map((chapter, i) => (
            <button
              key={chapter}
              title={chapter}
              aria-label={chapter}
              aria-current={reading === i ? 'location' : undefined}
              onClick={() => jumpTo(i)}
            >
              {number(i)}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
