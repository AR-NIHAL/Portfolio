import { useLayoutEffect } from 'react'

// The first loader is already painting before React starts. A restart creates
// another instance of the same element, without reloading the page.
export default function Boot({ onDone }: { onDone: () => void }) {
  useLayoutEffect(() => {
    const loader = document.querySelector('pulse-loader') ??
      document.body.appendChild(document.createElement('pulse-loader'))
    if (!customElements.get('pulse-loader')) {
      loader.remove()
      onDone()
      return
    }
    loader.addEventListener('pulse-finished', onDone, { once: true })
    loader.dispatchEvent(new Event('desktop-ready'))
    return () => {
      loader.removeEventListener('pulse-finished', onDone)
      loader.remove()
    }
  }, [onDone])
  return null
}
