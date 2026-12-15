const modes = document.querySelector('.modes')
function updateOptions() {
  const current = appearance.preference()
  for (const button of modes.children) {
    button.setAttribute('aria-pressed', button.dataset.mode === current)
  }
  for (const link of document.querySelectorAll('main a')) {
    const url = new URL(link.href)
    if (current === 'system') url.searchParams.delete('mode')
    else url.searchParams.set('mode',current)
    link.href = url.href
  }
}
for (const button of modes.children) {
  button.addEventListener('click', () => {
    const set = () => {
      appearance.choose(button.dataset.mode)
      updateOptions()
    }
    if (document.startViewTransition && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      document.startViewTransition(set)
    } else set()
  })
}
updateOptions()
modes.hidden = false
