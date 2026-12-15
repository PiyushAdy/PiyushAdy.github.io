const root = document.documentElement
const bar = document.querySelector('.bar')
const tabs = document.querySelector('.tabs')
const theme = document.querySelector('.theme')
const home = !!document.getElementById('home')
const links = [...document.querySelectorAll(home ? '.tabs a' : '.reading nav a')]
const sections = links.map(link => document.querySelector(link.hash))

const { design, params } = appearance
if (!home && design !== 'orbit') {
  params.set('project',location.pathname.split('/').pop().replace('.html',''))
}
// Keep the edition and selected project through case studies. The style chooser
// starts a fresh visit, carrying only an explicit light or dark preference.
function carryDesign() {
  for (const link of document.querySelectorAll('a[href*=".html"]')) {
    if (link.origin !== location.origin) continue
    link.search = link.matches('.styles') ? (params.has('mode') ? 'mode=' + appearance.preference() : '') : params.toString()
  }
}
carryDesign()
if (design === 'paper') {
  for (const img of document.querySelectorAll('.cover img')) {
    img.src = img.getAttribute('src').replace('portfolio/', '').replace('.svg','.webp')
  }
}

// The same sections work as a standalone profile, a phone switcher or a full spread.
function profileTopics() {
  const group = document.querySelector('.profile-topics')
  const buttons = [...group.querySelectorAll('button')]
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')))
  const compact = matchMedia('(max-width: 760px)')
  let selected = 0
  function choose(index) {
    selected = index
    group.hidden = !compact.matches && design === 'orbit'
    for (const [i,panel] of panels.entries()) {
      panel.hidden = !group.hidden && i !== index
      buttons[i].setAttribute('aria-pressed',i === index)
    }
  }
  function viaHash() {
    const id = location.hash.slice(1).split('/').pop()
    const index = panels.findIndex(panel => panel.id === id)
    if (index !== -1) {
      choose(index)
      document.getElementById('profile').scrollIntoView()
    }
  }
  buttons.forEach((button,i) => button.onclick = () => {
    choose(i)
    history.replaceState(null,'','#profile/' + panels[i].id)
  })
  compact.addEventListener('change', () => choose(selected))
  choose(0)
  addEventListener('hashchange',viaHash)
  viaHash()
}

function projectBrowser() {
  const work = document.getElementById('work')
  const items = [...work.querySelectorAll('.project')]
  const list = document.createElement('div')
  list.className = 'project-menu'
  list.setAttribute('role','group')
  list.setAttribute('aria-label','Choose project')
  const pane = document.createElement('div')
  pane.className = 'project-pane'
  const finder = document.createElement('div')
  finder.className = 'finder'
  finder.append(list,pane)
  work.querySelector('.gallery').before(finder)
  const controls = document.createElement('div')
  controls.className = 'pager'
  controls.innerHTML = '<span aria-live="polite"></span><button aria-label="Previous project"></button><button aria-label="Next project"></button>'
  const [prev,next] = controls.querySelectorAll('button')
  for (const button of [prev,next]) button.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'
  work.querySelector('.heading').append(controls)
  const label = controls.querySelector('span')
  const headingNumber = document.querySelector('#projects-title small')
  const page = n => String(n).padStart(2,'0')
  const slug = item => item.pathname.split('/').pop().replace('.html','')
  let selected = -1
  const buttons = items.map((item,i) => {
    const title = item.querySelector('h3').textContent.trim()
    const button = document.createElement('button')
    if (design === 'paper') {
      button.innerHTML = '<i aria-hidden="true">' + page(i+1) + '</i>'
    } else {
      button.innerHTML = '<svg viewBox="0 0 32 26" aria-hidden="true"><path fill="#1475cc" d="M0 4Q0 1 3 1h8l4 4h14q3 0 3 3v14q0 3-3 3H3q-3 0-3-3Z"/><rect x="2" y="7" width="28" height="10" rx="2" fill="#dff7ff"/><rect width="32" height="16" y="9" rx="3" fill="#54baff"/></svg>'
    }
    button.append(title)
    button.setAttribute('aria-controls','preview-' + i)
    button.addEventListener('click', () => select(i,true))
    button.addEventListener('keydown', e => {
      const step = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key]
      if (!step) return
      e.preventDefault()
      advance(step)
      buttons[selected].focus({preventScroll:true})
    })
    list.append(button)
    item.id = 'preview-' + i
    item.querySelector('h3 svg').remove()
    const action = document.createElement('span')
    action.className = 'button primary'
    action.textContent = 'Read case study ↗'
    item.append(action)
    pane.append(item)
    return button
  })
  const explore = document.createElement('button')
  explore.className = 'explore'
  explore.innerHTML = '<svg viewBox="0 0 20 20" width="16" aria-hidden="true"><path fill="currentColor" d="M4 4Q4 1 7 3L17 9Q19 10 17 11L7 17Q4 19 4 16Z"/></svg>How it works'
  pane.append(explore)
  explore.onclick = () => walkthrough(items[selected])
  function select(index,update) {
    if (index === selected) return
    const item = items[index]
    const name = slug(item)
    const other = (index-selected+items.length)%items.length
    finder.style.setProperty('--side', other === items.length-1 ? -1 : 1)
    selected = index
    items.forEach((item,i) => {
      item.hidden = index !== i
      buttons[i].setAttribute('aria-pressed', index === i)
    })
    const active = buttons[index]
    const position = page(index + 1)
    headingNumber.textContent = position
    label.textContent = position + ' / ' + page(items.length)
    explore.setAttribute('aria-label','How it works · ' + item.querySelector('h3').textContent.trim())
    list.scrollLeft = active.offsetLeft - (list.clientWidth-active.offsetWidth)/2
    work.style.setProperty('--project-color',getComputedStyle(item.querySelector('.cover')).getPropertyValue('--tint'))
    if (update && !params.has('preview')) {
      params.set('project',name)
      history.replaceState(null,'','?' + params + '#work')
      carryDesign()
    }
  }
  function advance(step) { select((selected + step + items.length) % items.length,true) }
  prev.onclick = () => advance(-1)
  next.onclick = () => advance(1)
  // A horizontal flick changes the project. All vertical gestures stay native.
  let start
  pane.addEventListener('touchstart',e => { start = e.touches.length === 1 ? e.touches[0] : null }, {passive:true})
  pane.addEventListener('touchend',e => {
    if (!start || e.touches.length) return
    const dx = e.changedTouches[0].clientX - start.clientX
    const dy = e.changedTouches[0].clientY - start.clientY
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.6)) {
      if (e.cancelable) e.preventDefault()
      advance(dx < 0 ? 1 : -1)
    }
    start = null
  },{passive:false})
  function restoreProject() {
    const name = new URLSearchParams(location.search).get('project')
    const index = items.findIndex(item => slug(item) === name)
    if (index < 0) params.delete('project')
    else params.set('project',name)
    select(Math.max(0,index),false)
    carryDesign()
  }
  restoreProject()
  addEventListener('popstate',restoreProject)
  document.querySelector('#projects-title b').textContent = 'Projects'
  document.querySelector('#all-projects').hidden = true
  work.querySelectorAll('.gallery').forEach(group => group.hidden = true)
}

// Native snap is sufficient on touch and trackpads. A discrete mouse wheel often
// moves less than half a screen, so allow one notch at a boundary to advance.
function stepByWheel() {
  let lockedUntil = 0
  let direction = 0
  window.addEventListener('wheel', event => {
    if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey ||
        !event.cancelable || event.target.closest('dialog, .project-menu') ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
    const step = Math.sign(event.deltaY)
    if (performance.now() < lockedUntil && direction === step) {
      event.preventDefault()
      return
    }
    if (!event.deltaMode && Math.abs(event.deltaY) < 75) return
    const index = sections.findIndex(section => {
      const box = section.getBoundingClientRect()
      const boundary = step === 1 ? box.bottom - innerHeight : box.top
      return Math.abs(boundary) <= 2
    })
    const next = sections[index + step]
    if (index < 0 || !next) return
    event.preventDefault()
    direction = step
    lockedUntil = performance.now() + (matchMedia('(prefers-reduced-motion:reduce)').matches ? 150 : 570)
    next.scrollIntoView({block:step > 0 ? 'start' : 'end'})
  }, {passive:false})
}

function choreograph() {
  const stages = document.querySelectorAll('.chapter')
  // Snapped neighbours can still intersect at a shared edge, even at zero height.
  // Separate exit and entry thresholds keep a partial scroll from restarting a scene.
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const shown = entry.intersectionRect.height
      const height = Math.min(entry.rootBounds?.height ?? innerHeight, entry.boundingClientRect.height)
      if (shown <= height * .06) entry.target.classList.remove('arrived')
      else if (shown >= height * .19) entry.target.classList.add('arrived')
    }
  }, {threshold:[0,.01,.025,.05,.08,.12,.16,.2,.3]})
  for (const stage of stages) observer.observe(stage)
}

function changeTheme() {
  appearance.choose(root.dataset.theme === 'dark' ? 'light' : 'dark')
  carryDesign()
}
const motionAllowed = matchMedia('(prefers-reduced-motion:no-preference)')
theme.addEventListener('click', () => {
  if (design === 'orbit' || !motionAllowed.matches || !document.startViewTransition) return changeTheme()
  const box = theme.getBoundingClientRect()
  root.style.setProperty('--origin', (box.x+box.width/2)+'px '+(box.y+box.height/2)+'px')
  root.classList.add('changing-theme')
  document.startViewTransition(changeTheme).finished.finally(() => root.classList.remove('changing-theme'))
})

// Measure only on section changes, font load and resize. Scrolling stays native.
function moveIndicator() {
  const active = tabs.querySelector('[aria-current]')
  if (!active) return
  tabs.style.setProperty('--x', active.offsetLeft + 'px')
  tabs.style.setProperty('--w', active.offsetWidth + 'px')
  tabs.classList.add('ready')
}
let previous = -1
function locate() {
  bar.classList.toggle('scrolled', scrollY > 16)
  const end = scrollY + innerHeight >= root.scrollHeight - 2
  const threshold = home ? innerHeight * .45 : bar.offsetHeight + 55
  // Short reports can show several anchors at the same final scroll position.
  const requested = !home && end ? links.findIndex(link => link.hash === location.hash) : -1
  const current = requested >= 0 && sections[requested].getBoundingClientRect().top >= bar.offsetHeight
    ? requested : end ? sections.length - 1 : Math.max(0,
    sections.findLastIndex(section => section.getBoundingClientRect().top <= threshold))
  if (previous === current) return
  previous = current
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
  moveIndicator()
}
addEventListener('hashchange', locate)
let frame
addEventListener('scroll', () => {
  if (!frame) frame = requestAnimationFrame(() => { frame = null; locate() })
}, {passive:true})
const sizes = new ResizeObserver(() => { locate(); moveIndicator() })
sizes.observe(tabs)
sizes.observe(document.body)
document.fonts.ready.then(moveIndicator)
locate()

function setupHome() {
  profileTopics()
  choreograph()
  if (matchMedia("(pointer:fine)").matches) stepByWheel()
  const toggle = document.querySelector('#all-projects')
  const archive = document.querySelector('#archive')
  const title = document.querySelector('#projects-title b')
  function showAll(open) {
    archive.hidden = !open
    document.getElementById('work').classList.toggle('expanded', open)
    toggle.setAttribute('aria-expanded', open)
    toggle.querySelector('span').textContent = open ? 'Featured only' : 'All projects'
    title.textContent = open ? 'All projects' : 'Selected projects'
  }
  if (design !== 'orbit') projectBrowser()
  else showAll(location.hash === '#archive')
  toggle.addEventListener('click', () => {
    showAll(archive.hidden)
    history.replaceState(null, '', archive.hidden ? '#work' : '#archive')
    const target = !archive.hidden && innerWidth < 761 ? archive : document.getElementById('work')
    target.scrollIntoView()
  })

  // The original public site used hash routes for the projects and profile subsections.
  function route() {
    const [id, part] = location.hash.slice(1).split('/')
    if (['queuegate','crucible','raftkv','throttle'].includes(id)) {
      location.replace(id + '.html' + location.search + (part ? '#' + part : ''))
    } else if (id === 'archive' && design !== 'orbit') {
      document.getElementById('work').scrollIntoView()
    } else if (id === 'archive') {
      showAll(true)
      const target = innerWidth < 761 ? archive : document.getElementById('work')
      target.scrollIntoView()
    } else if (part && id !== 'profile') {
      document.getElementById(part)?.scrollIntoView()
    } else if (id === 'work' && design === 'orbit') {
      showAll(false)
    }
  }
  window.addEventListener('hashchange', route)
  route()
  const resume = document.querySelector('[data-resume-url]')
  const url = resume.dataset.resumeUrl.trim()
  if (url.startsWith('https://')) {
    const link = document.createElement('a')
    link.href = url
    link.className = 'link'
    link.textContent = 'View resume ↗'
    resume.replaceChildren(link)
  }
  if (location.protocol !== 'file:') fetch('coding-stats.json').then(response => response.json()).then(data => {
    const rank = data.codeforces?.rank
    if (rank) document.querySelector('#rank').textContent = rank[0].toUpperCase() + rank.slice(1)
  }).catch(() => { /* Keep the rank in the page when offline. */ })
}
if (home) setupHome()
const copy = document.querySelector('.copy')
let clearStatus
copy?.addEventListener('click', async () => {
  const status = copy.nextElementSibling
  const value = home ? copy.previousElementSibling.textContent : location.href.split('#')[0]
  try {
    await navigator.clipboard.writeText(value)
    status.textContent = 'Copied!'
  } catch {
    status.textContent = home ? 'Select the address to copy it.' : 'Copy the URL from the address bar.'
  }
  clearTimeout(clearStatus)
  clearStatus = setTimeout(() => { status.textContent = '' }, 2800)
})

// Short, local explanations of the systems described in the case studies.
const stories = {
  queuegate: ['Who gets the last ticket?',
    ['Queue','Two buyers want one ticket. Redis keeps them in order, even when different servers handle their requests.'],
    ['Hold','A worker locks the event row in PostgreSQL. It checks for a free seat and reserves it for the first buyer.'],
    ['Confirm','A confirmation and an expiry arrive together. They take the same locks and check the same database clock. Only one can win.'],
    ['Receipt','If the buyer confirmed in time, a retry returns the same receipt. Otherwise the next buyer gets a chance.']],
  crucible: ['Did the refund go through?',
    ['Setup','A test case gives the agent a customer request and a fresh copy of the store.'],
    ['Refund','The tool sends the money. Crucible simulates a timeout before the agent receives the reply.'],
    ['Check','Repeating the payment could refund the customer twice. The careful agent checks the transaction status first.'],
    ['Verify','Crucible checks the tool calls and final store balance. The test passes when the customer receives exactly one refund and the agent reports it correctly.']],
  raftkv: ['A write with no reply',
    ['Write','A client sends an append request with its client ID and request number to the leader.'],
    ['Commit','The leader replicates the entry to a majority and commits it, then crashes before replying.'],
    ['Elect','The remaining nodes elect a new leader. The client sends the same request again.'],
    ['Recover','The new leader recognises the request number and returns the stored result. The value only changes once.']],
  throttle: ['Can this request pass?',
    ['Identify','Two servers receive requests from the same API key. Each finds the caller’s identity.'],
    ['Rules','The middleware looks up the request cost and the limits for this caller.'],
    ['Budget','A Redis script checks and updates the shared budget in one operation. Two servers cannot both spend the last allowance.'],
    ['Decide','Express passes an admitted request to the handler. A request over the limit is rejected.']]
}
function walkthrough(item) {
  const [question,...steps] = stories[item.pathname.split('/').pop().split('.')[0]]
  const dialog = document.createElement('dialog')
  dialog.className = 'story'
  dialog.setAttribute('aria-labelledby','story-title')
  dialog.innerHTML = '<header><strong></strong><form method="dialog"><button class="round" aria-label="Close walkthrough">×</button></form></header><h2 id="story-title"></h2><div class="stages"></div><div class="explanation" aria-live="polite"></div><footer><button class="previous">← Back</button><button class="button primary"></button></footer>'
  const bar = dialog.querySelector('.stages')
  const back = dialog.querySelector('.previous')
  const next = dialog.querySelector('.primary')
  const output = dialog.querySelector('.explanation')
  dialog.querySelector('strong').textContent = item.querySelector('h3').textContent
  dialog.querySelector('h2').textContent = question
  let step = 0
  steps.forEach(([name],i) => {
    const button = document.createElement('button')
    button.innerHTML = '<span>' + (i+1) + '</span>' + name
    button.onclick = () => go(i)
    bar.append(button)
  })
  function go(i) {
    step = i
    back.disabled = !i
    next.textContent = i === steps.length-1 ? 'Done' : 'Next step →'
    for (const [n,b] of [...bar.children].entries()) {
      b.setAttribute('aria-pressed',n === i)
      b.classList.toggle('past',n < i)
    }
    output.textContent = steps[i][1]
    if (motionAllowed.matches) output.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
  }
  next.onclick = () => step === steps.length-1 ? dialog.close() : go(step+1)
  back.onclick = () => go(step-1)
  dialog.onkeydown = event => {
    if (event.key === 'ArrowLeft' && step > 0) go(step-1)
    if (event.key === 'ArrowRight' && step < steps.length-1) go(step+1)
  }
  dialog.onclick = event => {
    const box = dialog.getBoundingClientRect()
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom)) dialog.close()
  }
  dialog.onclose = () => dialog.remove()
  document.body.append(dialog)
  dialog.showModal()
  go(0)
}

if (design !== 'orbit' && home) {
  if (design === 'glass') {
    const prism = document.createElement('div')
    prism.className = 'prism'
    document.querySelector('.sky').append(prism)
    const hero = document.getElementById('home')
    if (matchMedia('(pointer:fine)').matches) {
      hero.onpointermove = event => {
        if (!motionAllowed.matches) return
        prism.style.setProperty('--lx', (event.clientX/innerWidth-.5)*44+'px')
        prism.style.setProperty('--ly', (event.clientY/innerHeight-.5)*60+'px')
      }
      hero.onpointerleave = () => prism.removeAttribute('style')
    }
  } else {
    const plane = document.createElement('a')
    plane.className = 'letter'
    plane.href = document.querySelector('.email a').href
    plane.setAttribute('aria-label','Email Piyush')
    plane.innerHTML = '<span class="plane"><i></i><i></i><i></i><i></i></span>'
    document.querySelector('#contact .wrap').insertBefore(plane,document.querySelector('#contact footer'))
  }
}
if (!home && design === 'glass') {
  const art = document.querySelector('.case .cover')
  if (art) root.style.setProperty('--project-color',getComputedStyle(art).getPropertyValue('--tint'))
}

// The comparison can also run from disk, where file:// frames have separate origins.
// Preview commands only select a known section and appearance.
if (home && window !== parent && params.has('preview')) {
  root.style.scrollSnapType = 'none'
  let transition
  addEventListener('message',event => {
    if (event.source !== parent || event.data?.type !== 'portfolio-preview') return
    const {section,mode,animate,project} = event.data
    const target = sections.find(el=>el.id === section)
    if (!target || !['dark','light'].includes(mode)) return
    params.set('mode', mode)
    appearance.apply()
    const picker = [...document.querySelectorAll('.project-menu button')].find(el=>el.textContent.toLowerCase().endsWith(project))
    if (picker && picker.getAttribute('aria-pressed') !== 'true') picker.click()
    cancelAnimationFrame(transition)
    const start = scrollY
    const delta = target.offsetTop - start
    const move = top => scrollTo({top,behavior:'instant'})
    if (!animate || !motionAllowed.matches) return move(target.offsetTop)
    const begin = performance.now()
    function tick(now) {
      const t = Math.max(0,Math.min(1,(now-begin)/720))
      move(start + delta*t*t*(3-2*t))
      if (t < 1) transition = requestAnimationFrame(tick)
    }
    transition = requestAnimationFrame(tick)
  })
}

// A visitor can change a single condition and see the two possible outcomes.
// The examples are illustrative. Measurements stay in the separate testing section.
for (const example of document.querySelectorAll('.example')) {
  const choices = [...example.querySelectorAll('button[aria-controls]')]
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      for (const button of choices) {
        const active = button === choice
        button.setAttribute('aria-pressed',active)
        document.getElementById(button.getAttribute('aria-controls')).hidden = !active
      }
    })
  }
}
