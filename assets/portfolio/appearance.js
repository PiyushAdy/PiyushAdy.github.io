// A shared link can request a palette. Ordinary visits follow the device, even
// if its appearance changes while the portfolio is open.
const appearance = (() => {
  const params = new URLSearchParams(location.search)
  const design = ['glass','paper','orbit'].includes(params.get('design')) ? params.get('design') : 'paper'
  const system = matchMedia('(prefers-color-scheme: dark)')
  const root = document.documentElement
  const meta = document.querySelector('meta[name="theme-color"]')
  const preference = () => ['dark','light'].includes(params.get('mode')) ? params.get('mode') : 'system'
  function apply() {
    root.dataset.theme = preference() === 'system' ? (system.matches ? 'dark' : 'light') : preference()
    document.querySelector('.theme')?.setAttribute('aria-pressed', root.dataset.theme === 'dark')
    const color = getComputedStyle(root).getPropertyValue('--bg').trim()
    if (color) meta.content = color
  }
  function choose(mode) {
    if (mode === 'system') params.delete('mode')
    else params.set('mode',mode)
    const url = new URL(location.href)
    url.search = params.toString()
    history.replaceState(history.state,'',url)
    apply()
  }
  root.dataset.design = design
  apply()
  document.addEventListener('DOMContentLoaded',apply)
  system.addEventListener('change',apply)
  addEventListener('pageshow',event => { if (event.persisted) apply() })
  return { design, params, preference, choose, apply }
})()

// Only cross-document transitions share the landscape. Palette changes need
// a single snapshot, so the theme reveal covers text and art together.
function shareLandscape(event) {
  if (!event.viewTransition || location.hash) return
  const root = document.documentElement
  root.classList.add('travelling')
  event.viewTransition.finished.finally(() => root.classList.remove('travelling'))
}
addEventListener('pageswap', shareLandscape)
addEventListener('pagereveal', shareLandscape)
