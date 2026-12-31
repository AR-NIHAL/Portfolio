import { Atlas } from './Atlas'
import { Orbit } from './Orbit'
import { Pulse } from './Pulse'
import './projects.css'

const labels = {
  orbit: 'Orbit simulator',
  pulse: 'Pulse sequencer',
  atlas: 'Atlas route finder',
}

export type DemoId = keyof typeof labels

export default function ProjectDemo({ id, reducedMotion }: { id: DemoId; reducedMotion?: boolean }) {
  const reduced = reducedMotion ?? (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  return (
    <section className="ni-demo" data-demo={id} data-reduced={reduced} aria-label={labels[id]}>
      {id === 'orbit' && <Orbit key={String(reduced)} reducedMotion={reduced} />}
      {id === 'pulse' && <Pulse />}
      {id === 'atlas' && <Atlas />}
    </section>
  )
}
