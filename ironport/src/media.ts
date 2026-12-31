/** Explicit relative paths work on a domain, a subdirectory and in the portable build. */
export const media = {
  hero: './media/hero.webp',
  front: './media/front.webp',
  profile: './media/profile.webp',
  side: './media/side.webp',
  reveal: './media/reveal.webp',
  storm: './media/storm.webp',
} as const

/** Hide a damaged resource and keep the HTML usable even without a GPU. */
export function recoverImage(img: HTMLImageElement) {
  if (img.dataset.backup || img.classList.contains('storm') || img.classList.contains('reveal')) {
    img.style.visibility = 'hidden'
    img.dataset.missing = 'true'
    return
  }
  img.dataset.backup = 'true'
  img.src = img.classList.contains('front') ? media.hero : media.front
}
