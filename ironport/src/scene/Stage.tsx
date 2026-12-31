import { useLayoutEffect, useRef } from 'react'
import { runSequence } from './sequence'
import { media, recoverImage } from '../media'

interface Props {
  onChange: (index: number) => void
  reduced: boolean
  paused: boolean
}

export default function Stage({ onChange, reduced, paused }: Props) {
  const frame = useRef<HTMLDivElement>(null)
  const playback = useRef<ReturnType<typeof runSequence> | null>(null)
  useLayoutEffect(() => {
    const current = playback.current = runSequence(frame.current!, onChange)
    return () => current.dispose()
  }, [onChange])
  useLayoutEffect(() => {
    playback.current?.setMode(reduced, paused)
  }, [reduced, paused])

  return <div className="stage" ref={frame} aria-hidden="true">
    <img alt="" className="storm" onError={e => recoverImage(e.currentTarget)} src={media.storm} fetchPriority="low" />
    <div className="daylight">
      <div className="face-curtain">
        <img alt="" className="plate reveal" onError={e => recoverImage(e.currentTarget)} src={media.reveal} fetchPriority="low" />
      </div>
    </div>
    <canvas className="pilot-layer" />
    <div className="portrait-layer">
      <img alt="" className="plate front" onError={e => recoverImage(e.currentTarget)} src={media.front} fetchPriority="high" />
      <img alt="" className="plate profile" onError={e => recoverImage(e.currentTarget)} src={media.profile} fetchPriority="low" />
      <img alt="" className="plate side" onError={e => recoverImage(e.currentTarget)} src={media.side} fetchPriority="low" />
    </div>
    <div className="haze" />
    <canvas className="sparks" />
    <div className="light-pass" />
    <div className="shade" />
  </div>
}
