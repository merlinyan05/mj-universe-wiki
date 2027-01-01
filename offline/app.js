'use strict'
const $ = (s) => document.querySelector(s)
const stage = $('#stage'),
  modal = $('#overlay'),
  sheet = $('#sheet')
const { docs, profiles: people, edges, extras } = JSON.parse($('#data').textContent)
$('#data').remove()
const names = Object.keys(people)
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
const pad = (n, len = 2) => String(n).padStart(len, '0')
const entryPath = (n) => `characters/${n}.md`
// Keep every still at its natural proportions. Card formats share a single face position.
const pic = (n, cls = '') => {
  const p = people[n]
  return `<span class="crop"><img alt="" draggable="false" class="${cls}" data-frame="${esc(n)}" src="${p.image}"></span>`
}
function fitPhoto(frame) {
  const image = frame.firstElementChild
  if (!image?.naturalWidth) return
  const p = people[image.dataset.frame]
  const [x, y, face] = p.focus
  const w = frame.clientWidth,
    h = frame.clientHeight
  const hero = image.classList.contains('hero-pic')
  const frac = hero ? 0.36 : frame.closest('.lib-art,.rg-sheet-art') ? 0.25 : 0.53
  const ratio = image.naturalWidth / image.naturalHeight
  const width = Math.max(w, h * ratio, Math.min(4 * w, (frac * w) / face))
  const height = width / ratio
  const cx = frame.closest('.lib-art') ? 0.66 : 0.5
  // Keep low-held props visible in the classroom portraits.
  const cy = hero ? (p.extra ? 0.39 : 0.33) : frame.closest('.lib-art') ? 0.34 : 0.45
  const left = Math.max(w - width, Math.min(0, w * cx - x * width))
  const top = Math.max(h - height, Math.min(0, h * cy - y * height))
  Object.assign(image.style, {
    width: `${width}px`,
    height: `${height}px`,
    left: `${left}px`,
    top: `${top}px`,
  })
}
const photoSizes = new ResizeObserver((items) => items.forEach((entry) => fitPhoto(entry.target)))
document.addEventListener(
  'load',
  (e) => {
    const im = e.target
    if (im instanceof HTMLImageElement && im.hasAttribute('data-frame') && im.parentElement) {
      photoSizes.observe(im.parentElement)
      fitPhoto(im.parentElement)
    }
  },
  true,
)
function openPhoto(n, extra = false) {
  const p = people[n]
  const source = p.extra
    ? '自制校园短剧静帧 · Agnes Video 2.5 Flash'
    : '同学录人物配图 · Agnes Image 2.5 Flash'
  const caption = extra ? p.note : p.caption
  frame(
    extra ? '课间抓拍' : n,
    `<div class="body print-view"><img src="${extra ? extras[p.extra] : p.image}" alt="${esc(caption)}"><p>${source}</p></div>`,
    'photo-view',
  )
}
function album(n) {
  const p = people[n]
  const edge = edges.find(
    (e) => (e.a === n && (!p.pair || p.pair === e.b)) || (e.b === n && (!p.pair || p.pair === e.a)),
  )
  const other = edge.a === n ? edge.b : edge.a
  const sub = p.extra
    ? `<button class="second-print print-paper" data-action="extra" title="查看课间抓拍">
        <span class="crop"><img class="shared-shot" src="${extras[p.extra]}" alt="课间抓拍"></span>
        <b>${esc(p.note)}</b></button>`
    : `<button class="second-print print-paper" data-person="${esc(other)}" title="翻到${esc(other)}">
        ${pic(other)}<b>${esc(edge.a === n ? edge.ab : edge.ba)} · ${esc(other)}</b></button>`
  return `<div class="album">
    <button class="main-print print-paper" data-action="photo" title="放大照片，查看来源">
      ${pic(n, 'hero-pic')}<b>${esc(p.caption)}</b>
    </button>${sub}
    <svg viewBox="0 0 154 101" class="plane" aria-hidden="true"><path d="M3 86C74 112 112 46 55 69S90 132 111 54" stroke-dasharray="4 6"/><path d="M64 27 149 6 125 68 106 43 91 60 92 37Z M92 37 149 6 106 43 91 60 M112 40 148 6"/></svg>
  </div>`
}
const refs = (list) =>
  list.map((id) => `<button class="ref" data-doc="sources/${esc(id)}.md">${esc(id)}</button>`).join('')
const favoriteKey = 'mj-universe-wiki:stars:v1'
let saved = new Set()
try {
  saved = new Set(JSON.parse(localStorage.getItem(favoriteKey) || '[]').filter((n) => names.includes(n)))
} catch {}
let current = names[0],
  view = 'home',
  start = 0,
  noticeTimer
const symbols = {
  grid: 'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
  star: 'M12 2l3 6.45 7 1.04-5.08 4.93 1.2 7-6.12-3.3-6.18 3.3 1.18-7-5-4.93 7-1.04Z',
  search: 'M17.6 10.25a7.35 7.35 0 1 1-14.7 0 7.35 7.35 0 1 1 14.7 0ZM16 16l5 5',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  back: 'M21 12H3m7-7-7 7 7 7',
  close: 'M5 5l14 14M5 19 19 5',
  info: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 11v6m0-10v.5',
  nodes: 'M12 2 15 5 12 8 9 5ZM5 14l3 3-3 3-3-3ZM19 14l3 3-3 3-3-3ZM10 7l-4 7m8-7 4 7m-10 3h8',
  book: 'M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zm9 2v15',
  file: 'M3 4h7l2 2h9v14H3ZM3 10h18',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
}
function icon(k) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[k]}"/></svg>`
}
document.querySelectorAll('[data-icon]').forEach((el) => (el.outerHTML = icon(el.dataset.icon)))
function notify(text) {
  const bar = $('#notice')
  bar.textContent = text
  bar.classList.add('show')
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => bar.classList.remove('show'), 1800)
}
function card(n) {
  return `<button data-person="${esc(n)}" class="face${n.length > 5 ? ' long-name' : ''}${n === current ? ' selected' : ''}" aria-pressed="${n === current}">
  ${pic(n)}<strong>${esc(n)}</strong></button>`
}
function saveStar() {
  if (saved.has(current)) saved.delete(current)
  else saved.add(current)
  const status = saved.has(current)
  $('#save').setAttribute('aria-pressed', status)
  $('#save').title = status ? '取消收藏' : '收藏人物'
  try {
    localStorage.setItem(favoriteKey, JSON.stringify([...saved]))
    notify(status ? `已收藏${current}` : `已取消收藏${current}`)
  } catch {
    notify(status ? '已收藏，仅本次打开有效' : '已取消收藏')
  }
}
function pageSize() {
  return innerWidth < 580 ? 4 : innerWidth < 850 ? 6 : innerWidth < 1100 ? 8 : 10
}
function roster() {
  const size = pageSize()
  start = Math.floor(names.indexOf(current) / size) * size
  // A partial final page also shows the preceding neighbors at the left.
  const first = Math.max(0, Math.min(start, names.length - size))
  const batch = names.slice(first, first + size)
  const strip = $('#strip')
  strip.style.setProperty('--slots', size)
  strip.innerHTML = batch.map(card).join('')
  $('#pageLabel').textContent = `${pad(names.indexOf(current) + 1)} / ${pad(names.length)}`
}
function showHero() {
  const p = people[current],
    num = names.indexOf(current) + 1
  const size = current.length > 5 ? 'tiny' : current.length >= 4 ? 'compact' : ''
  stage.innerHTML = `<div class="showcase">
   <div class="hero">
     ${album(current)}
     <section class="dossier" aria-live="polite">
       <div class="serial"><span>复联一班 · 同学录</span><b>第 ${pad(num)} 页</b></div>
       <div class="heading">
         <h1 class="${size}">${esc(current)}<svg class="sketch" viewBox="0 0 244 21" preserveAspectRatio="none" aria-hidden="true"><path d="M3 14C81 1 183 0 239 8Q140 4 23 19Q112 9 221 14"/></svg></h1>
         ${current === '灭霸' ? '<span class="side-note"><svg viewBox="0 0 74 35"><path d="M70 4Q62 35 6 19M24 9 5 19 19 32"/></svg>灭建国他儿子</span>' : ''}
       </div>
       <div class="attributes">${p.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
       <p>${esc(p.intro)}</p>
       <div class="actions">
         <button class="solid" data-doc="${esc(entryPath(current))}">${icon('book')}完整档案</button>
         <button class="outline" data-view="graph">${icon('nodes')}人物关系</button>
         <button class="save" id="save" data-action="save" title="${saved.has(current) ? '取消收藏' : '收藏人物'}" aria-label="收藏人物" aria-pressed="${saved.has(current)}">${icon('star')}</button>
       </div>
     </section>
   </div>
   <section class="deck" aria-label="人物选择">
     <div class="deck-top"><b>人物点名册</b><span id="pageLabel"></span><i></i>
       <button data-action="all">${icon('grid')}全部人物</button>
     </div>
     <div class="track"><button data-step="-1" aria-label="上一页人物">${icon('left')}</button>
      <div id="strip"></div>
      <button data-step="1" aria-label="下一页人物">${icon('right')}</button></div>
   </section></div>`
  roster()
}
function navigate(next) {
  if (modal.open) modal.close()
  $('#notice').classList.remove('show')
  view = next
  for (const link of document.querySelectorAll('nav [data-view]')) {
    if (link.dataset.view === view) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  if (view === 'home') showHero()
  else if (view === 'graph') renderGraph(true)
  else renderLibrary()
  window.scrollTo(0, 0)
}
function change(offset) {
  current = names[(names.indexOf(current) + offset + names.length) % names.length]
  showHero()
}
addEventListener('resize', () => {
  if (view === 'home') roster()
})
addEventListener('DOMContentLoaded', () => navigate('home'))
// Keep the search query and reading position when following citations.
let panels = []
function openPanel(panel) {
  if (!modal.open) panels = []
  else if (panels.length) panels.at(-1).y = $('.body').scrollTop
  panels.push(panel)
  drawPanel()
}
function closePanel() {
  panels.pop()
  if (panels.length) drawPanel()
  else modal.close()
}
function frame(title, body, type = '') {
  modal.className = type
  sheet.innerHTML = `<div class="bar">
    ${panels.length > 1 ? `<button data-action="back" aria-label="返回">${icon('back')}</button>` : ''}
    <h2 id="dialogTitle">${esc(title)}</h2>
    <button data-action="close" aria-label="关闭">${icon('close')}</button></div>${body}`
  if (!modal.open) modal.showModal()
  sheet.querySelector('input, [data-action="close"]').focus({ preventScroll: true })
}
function drawPanel() {
  const p = panels.at(-1)
  switch (p.type) {
    case 'search':
      searchPanel(p)
      break
    case 'doc':
      read(p)
      break
    case 'all':
    case 'favorites':
      gallery(p)
      break
    case 'photo':
    case 'extra':
      openPhoto(current, p.type === 'extra')
      break
    case 'about':
      frame(
        '关于 MJ 宇宙设定集',
        `<article class="body prose">
        <div class="kicker">MJ 宇宙同学录 V2　·　复联一班</div>
        <p>这是由社区整理的非官方离线图鉴。${names.length} 位人物、${edges.length} 组关系与 ${Object.keys(docs).length} 篇文档可以离线查阅。外链标有 ↗，打开原视频和站外参考需要联网。</p>
        <p>「复联一班」同学录借用校园短剧里的班名，收录的角色来自不同故事。照片下的手写批注是编者配文。影片、作者补充和评论共创分开记录。每段关系都能回到对应片例，不同作者的设定可以并存。</p>
        <h3>浏览图鉴</h3>
        <p><kbd>←</kbd> <kbd>→</kbd> 切换人物　<kbd>/</kbd> 搜索全库　<kbd>Esc</kbd> 返回</p>
        <p>点人物旁的星标收藏，点顶栏星标查看。收藏保存在当前浏览器，换设备或文件位置后可能需要重新收藏。</p>
        <h3>署名与版本</h3>
        <p>MJ 宇宙设定资料库贡献者 · 原创整理采用 CC BY-SA 4.0。本版增补人物导读、关系摘录和校园同人配图。所有人物图均由项目使用 Agnes 生成。点击大图可查看所用模型。形象和商标等权利归原权利人。</p><p>题字使用马善政毛笔楷书，依 SIL OFL 1.1 许可嵌入。</p>
        <p><a data-doc="ATTRIBUTION.md" href="#credits">署名与第三方资料</a>　<a data-doc="sources/README.md" href="#sources">原片出处</a>　<a href="https://github.com/merlinyan05/mj-universe-wiki" target="_blank" rel="noopener noreferrer">GitHub 项目</a></p>
      </article>`,
      )
  }
  if (p.y !== undefined) $('.body').scrollTop = p.y
}
function gallery(p) {
  const fav = p.type === 'favorites'
  const filter = p.filter || '全部'
  const list = names.filter(
    (n) => (!fav || saved.has(n)) && (filter === '全部' || people[n].worlds.includes(filter)),
  )
  const choices = ['全部', '校园', '常规', '日常', 'CP', '饥饿站台', '跨界']
  frame(
    fav ? '我的收藏' : view === 'graph' ? '切换图谱中心' : '全部人物',
    `${fav ? '' : `<div class="filters">${choices.map((w) => `<button data-filter="${w}" aria-pressed="${filter === w}">${w}</button>`).join('')}</div>`}
    <div class="body">${!list.length ? `<div class="empty">${icon('star')}还没有收藏的人物。<br>点击人物介绍旁的星标，把常看的档案放在这里。</div>` : `<div class="tiles">${list.map(card).join('')}</div>`}</div>`,
    'gallery',
  )
}
function group(path) {
  return (
    {
      characters: '人物档案',
      sources: '来源记录',
      relationships: '人物关系',
      universes: '多元宇宙',
      memes: '经典梗库',
      templates: '资料模板',
    }[path.split('/')[0]] || '资料库'
  )
}
function read(p) {
  const doc = docs[p.path]
  const n = names.find((k) => entryPath(k) === p.path)
  const lead = n
    ? `<section class="doc-character">
      <button data-person="${esc(n)}">${pic(n)}<span>${esc(n)}<small>前往图鉴 ${icon('right')}</small></span></button>
      <div>导读出处　${refs(people[n].refs)}</div>
    </section>`
    : ''
  frame(
    doc.title,
    `<article class="body prose">
   ${lead}<div id="article">${doc.html}</div>
   <div class="end">MJ 宇宙设定资料库贡献者　·　<a data-doc="ATTRIBUTION.md" href="#credits">署名与来源</a></div>
  </article>`,
    'reader',
  )
  const body = $('.body')
  const headings = [...body.querySelectorAll('#article :is(h2,h3,h4)')]
  if (headings.length > 3) {
    const sections = document.createElement('div')
    sections.className = 'chapters'
    sections.innerHTML = `${icon('list')}<select aria-label="章节目录"><option value="">章节目录 · ${headings.length}</option>${headings.map((h, i) => `<option value="${i}">${esc(h.textContent)}</option>`).join('')}</select>`
    body.before(sections)
    const select = sections.querySelector('select')
    select.onchange = () => {
      if (select.value) headings[+select.value].scrollIntoView({ block: 'start' })
    }
  }
  if (p.term) {
    const root = $('#article')
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const nodes = []
    while (walk.nextNode()) nodes.push(walk.currentNode)
    for (const node of nodes) {
      const i = node.data.toLowerCase().indexOf(p.term)
      if (i < 0) continue
      const match = node.splitText(i)
      match.splitText(p.term.length)
      const mark = document.createElement('mark')
      match.replaceWith(mark)
      mark.append(match)
    }
  }
  if (p.y === undefined) {
    const anchor = p.anchor
      ? [...body.querySelectorAll('[id]')].find((el) => el.id === p.anchor)
      : p.term && !doc.title.toLowerCase().includes(p.term)
        ? $('#article mark')
        : null
    if (anchor && body.contains(anchor)) anchor.scrollIntoView({ block: p.anchor ? 'start' : 'center' })
  }
}
const index = Object.entries(docs).map(([path, d]) => ({
  path,
  title: d.title,
  text: d.text.toLowerCase(),
  key: d.title.toLowerCase(),
  type: group(path),
}))
function searchPanel(p) {
  frame(
    '搜索全库',
    `<div class="inputRow">${icon('search')}<input id="query" type="search" autocomplete="off" placeholder="人物、台词、故事或来源编号…" aria-label="输入关键词" maxlength="100"></div><div class="body results"></div>`,
    'find',
  )
  const input = $('#query')
  const results = $('.results')
  function update() {
    p.value = input.value
    const q = p.value.trim().toLowerCase()
    if (!q) {
      results.innerHTML = `<div class="hint">从这些问题开始</div>
       <div class="filters">${['灭建国', '火箭', '这下玩大了', '67 餐厅', '蚁人去哪了', '月考'].map((m) => `<button data-query="${m}">${m}</button>`).join('')}</div>
       <div class="hint">浏览索引</div>${['characters', 'universes', 'relationships', 'memes', 'sources'].map((dir) => `<button class="hit" data-doc="${dir}/README.md">${esc(docs[dir + '/README.md'].title)}${icon('right')}</button>`).join('')}`
      return
    }
    const matches = index.filter((d) => d.text.includes(q))
    function score(d) {
      if (d.key === q) return 0
      if (d.key.includes(q)) return 1
      if (d.path.startsWith('characters/')) return 2
      return d.path.startsWith('sources/') ? 4 : 3
    }
    matches.sort((a, b) => score(a) - score(b))
    const found = names.filter((n) =>
      [n, people[n].en, ...people[n].tags].some((key) => key.toLowerCase().includes(q)),
    )
    const preview = (d) => {
      const i = d.text.indexOf(q)
      const a = Math.max(0, i - 26),
        text = docs[d.path].text
      return (
        (a ? '…' : '') +
        esc(text.slice(a, i)) +
        `<mark>${esc(text.slice(i, i + q.length))}</mark>` +
        esc(text.slice(i + q.length, i + q.length + 56))
      )
    }
    const max = p.limit || 25
    results.innerHTML =
      (found.length
        ? `<div class="quick">${found.map((n) => `<button data-person="${esc(n)}">${pic(n)}${esc(n)}</button>`).join('')}</div>`
        : '') +
      `<div class="hint" role="status">${matches.length ? `找到 ${matches.length} 篇相关文档` : '没有匹配的正文，试试更短的关键词。'}</div>` +
      matches
        .slice(0, max)
        .map(
          (d) => `<button class="hit" data-doc="${esc(d.path)}" data-term="${esc(q)}">
         <span><b><em>${d.type}</em>${esc(d.title)}</b><small>${preview(d)}</small></span>${icon('right')}</button>`,
        )
        .join('') +
      (matches.length > max
        ? `<button class="more" data-action="more">更多结果　${max} / ${matches.length}</button>`
        : '')
  }
  input.value = p.value || ''
  input.addEventListener('input', () => {
    p.limit = 25
    results.scrollTop = 0
    update()
  })
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing && input.value.trim())
      results.querySelector('button')?.click()
  })
  input.focus()
  update()
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button,a')
  if (!button) return
  const d = button.dataset
  if (d.doc) {
    e.preventDefault()
    if (docs[d.doc]) openPanel({ type: 'doc', path: d.doc, anchor: d.anchor, term: d.term })
    else notify('未找到这个条目')
    return
  }
  if (d.view) {
    navigate(d.view)
    return
  }
  if (d.person) {
    const toGraph = view === 'graph' && modal.open && panels.at(-1)?.type === 'all'
    current = d.person
    if (view === 'home' && !modal.open) {
      showHero()
      $('#strip .selected').focus({ preventScroll: true })
    } else navigate(toGraph ? 'graph' : 'home')
    return
  }
  if (d.step) {
    const slots = pageSize(),
      pages = Math.ceil(names.length / slots)
    current = names[((start / slots + Number(d.step) + pages) % pages) * slots]
    showHero()
    $(`[data-step="${d.step}"]`).focus({ preventScroll: true })
    return
  }
  if (d.world) {
    openPanel({ type: 'all', filter: d.world })
    return
  }
  if (d.filter) {
    panels.at(-1).filter = d.filter
    gallery(panels.at(-1))
    return
  }
  if (d.query) {
    $('#query').value = d.query
    $('#query').dispatchEvent(new Event('input'))
    $('#query').focus()
    return
  }
  switch (d.action) {
    case 'home':
      navigate('home')
      break
    case 'photo':
    case 'extra':
      openPanel({ type: d.action })
      break
    case 'save':
      saveStar()
      break
    case 'back':
      closePanel()
      break
    case 'close':
      modal.close()
      break
    case 'more': {
      const p = panels.at(-1)
      p.limit = (p.limit || 25) + 25
      p.y = $('.body').scrollTop
      drawPanel()
      break
    }
    case 'all':
    case 'favorites':
    case 'about':
    case 'search':
      openPanel({ type: d.action })
  }
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  closePanel()
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.close()
})
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.altKey || e.ctrlKey || e.isComposing || modal.open) return
  if (e.key === '/') {
    e.preventDefault()
    openPanel({ type: 'search' })
  }
  if (e.key === 'Escape' && view !== 'home') navigate('home')
  if (view === 'home' && ['ArrowRight', 'ArrowLeft'].includes(e.key)) {
    e.preventDefault()
    change(e.key === 'ArrowRight' ? 1 : -1)
  }
})
let touch
stage.addEventListener(
  'touchstart',
  (e) => {
    touch = e.touches[0]
  },
  { passive: true },
)
stage.addEventListener(
  'touchend',
  (e) => {
    if (view !== 'home' || !touch || e.touches.length) return
    const x = touch.clientX - e.changedTouches[0].clientX
    const y = touch.clientY - e.changedTouches[0].clientY
    if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y) * 1.8) change(Math.sign(x))
    touch = null
  },
  { passive: true },
)
