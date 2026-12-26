import {icon} from './icons.js'
import './highlights.css'

// The swap happens at the dimmest frame of the blink, after the intro.
// CSS stops the animation while the room is in focus or motion is reduced.
export function setupHighlights(label, toggle, titles, motion) {
  let index = 0
  let paused = false

  function show(i) {
    index = i % titles.length
    label.textContent = titles[index]
    label.classList.toggle('compact', titles[index].length > 21)
  }

  function syncControl() {
    const manual = motion.matches
    const action = manual ? 'Next highlight' : paused ? 'Resume highlights' : 'Pause highlights'
    toggle.title = action
    toggle.setAttribute('aria-label', action)
    toggle.innerHTML = icon(manual ? 'arrow' : paused ? 'play' : 'pause')
    label.classList.toggle('paused', paused || manual)
    label.setAttribute('aria-live', manual ? 'polite' : 'off')
  }

  label.addEventListener('animationiteration', event => {
    if (event.animationName === 'title-blink' && !paused && !motion.matches) show(index + 1)
  })
  toggle.addEventListener('click', () => {
    if (motion.matches) return show(index + 1)
    paused = !paused
    syncControl()
  })
  motion.addEventListener('change', syncControl)
  show(0)
  syncControl()
}
