// Keep the entry free of render-blocking app styles. Give the BIOS its own
// paint before importing React, the window manager and their stylesheets.
const message = document.getElementById('load-error')!
message.dataset.entry = 'loaded'
let started = false
let observer: PerformanceObserver | undefined
function openDesktop() {
  if (started) return
  started = true
  clearTimeout(fallback)
  observer?.disconnect()
  void import('./mount').catch((error) => {
    console.error('The desktop could not load.', error)
    document.querySelector('pulse-loader')?.remove()
    message.hidden = false
  })
}
// On engines with paint timing, wait for the first visible pixels. A
// suspended tab can throttle both paint notifications and animation frames.
const fallback = window.setTimeout(openDesktop, 900)
if (document.hidden) openDesktop()
else if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('paint')) {
  observer = new PerformanceObserver(openDesktop)
  observer.observe({ type: 'paint', buffered: true })
} else {
  requestAnimationFrame(() => requestAnimationFrame(openDesktop))
}
