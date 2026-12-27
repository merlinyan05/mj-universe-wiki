// All links retain their original source, whichever end of the relationship is selected.
let rgSelected = 0
function renderGraph(reset = false) {
  const links = []
  for (const edge of edges) {
    if (edge.a === current) links.push({ name: edge.b, role: edge.ab, edge })
    if (edge.b === current) links.push({ name: edge.a, role: edge.ba, edge })
  }
  if (reset || rgSelected >= links.length) rgSelected = 0
  const count = links.length
  const total = Math.ceil(count / 6)
  const page = Math.floor(rgSelected / 6)
  const first = page * 6
  const shown = links.slice(first, first + 6)
  const num = (n) => String(n).padStart(2, '0')
  // The chart and the SVG use the same percentage coordinates at every screen size.
  const positions = [
    [],
    [[77, 50]],
    [
      [85, 50],
      [15, 50],
    ],
    [
      [50, 17],
      [80, 72],
      [20, 72],
    ],
    [
      [77, 20],
      [77, 80],
      [23, 80],
      [23, 20],
    ],
    [
      [50, 17],
      [85, 40],
      [72, 82],
      [28, 82],
      [15, 40],
    ],
    [
      [69, 17],
      [87, 50],
      [69, 83],
      [31, 83],
      [13, 50],
      [31, 17],
    ],
  ][shown.length]
  const cx = count === 1 ? 25 : 50
  function node(name, role, i, x, y) {
    const attrs =
      i === -1
        ? `data-person="${esc(name)}" title="查看${esc(name)}的档案" aria-label="查看${esc(name)}的档案"`
        : `data-rg-index="${i}" aria-pressed="${i === rgSelected}"`
    return `<button type="button" class="rg-node${i === -1 ? ' rg-root' : ''}" ${attrs} style="left:${x}%;top:${y}%">
      <span class="rg-frame">${pic(name)}</span>
      <span class="rg-label"><b>${esc(name)}</b>${role ? `<small>${esc(role)}</small>` : ''}</span>
    </button>`
  }
  function spoke([x, y], i) {
    const mx = cx + (x - cx) * 0.57,
      my = 50 + (y - 50) * 0.57
    return `<g data-rg-line="${first + i}" class="${first + i === rgSelected ? 'rg-active' : ''}">
      <line x1="${cx}%" y1="50%" x2="${x}%" y2="${y}%"></line>
      <circle cx="${mx}%" cy="${my}%" r="3"></circle></g>`
  }
  function detail() {
    if (!count) return '<p class="rg-text">这位人物还没有收录可核对的关系。</p>'
    const { name, role, edge } = links[rgSelected]
    return `<div class="rg-sheet-art">
      <div class="rg-serial">MJ &nbsp;/&nbsp; ${String(names.indexOf(name) + 1).padStart(3, '0')}</div>
      ${pic(name)}
      <div class="rg-title"><span>${esc(people[name].en)}</span><h2>${esc(name)}</h2></div>
    </div>
    <div class="rg-body">
      <div class="rg-pair" aria-label="${esc(current)}的关系人物，${esc(role)}，${esc(name)}"><span>${esc(current)}</span><i></i><b>${esc(role)}</b><i></i><span>${esc(name)}</span></div>
      <p class="rg-text">${esc(edge.detail)}</p>
      <div class="rg-citations"><span>片例出处</span>${refs(edge.refs)}</div>
      <div class="rg-actions">
        <button type="button" data-rg-focus>${icon('nodes')}以此为中心</button>
        <button type="button" data-person="${esc(name)}">${icon('book')}查看档案</button>
      </div>
    </div>`
  }

  stage.innerHTML = `<section class="rg-view" aria-label="人物关系图谱">
    <section class="rg-map">
      <div class="rg-header">
        <h1>${esc(current)}<small>${count} 条关系</small></h1>
        <button type="button" data-action="all">${icon('grid')}切换人物</button>
      </div>
      <div class="rg-field">
        <div class="rg-scope">
          <svg class="rg-lines" aria-hidden="true" width="100%" height="100%">
            <ellipse cx="50%" cy="50%" rx="37%" ry="38%"></ellipse>
            <ellipse cx="50%" cy="50%" rx="26%" ry="27%"></ellipse>
            <ellipse cx="50%" cy="50%" rx="15%" ry="16%"></ellipse>
            <line x1="2%" x2="98%" y1="50%" y2="50%"></line>
            <line x1="50%" x2="50%" y1="1%" y2="99%"></line>
            ${positions.map(spoke).join('')}
          </svg>
          ${shown.map(({ name, role }, i) => node(name, role, first + i, ...positions[i])).join('')}
          ${node(current, '', -1, cx, 50)}
        </div>
      </div>
      <div class="rg-footer">
        <span>${icon('nodes')}点选人物查看关系</span>
        ${
          total > 1
            ? `<div class="rg-pagination" aria-label="关系翻页">
          <button type="button" data-rg-page="-1" aria-label="上一页">${icon('left')}</button>
          <span><b>${num(page + 1)}</b> / ${num(total)}</span>
          <button type="button" data-rg-page="1" aria-label="下一页">${icon('right')}</button>
        </div>`
            : ''
        }
      </div>
    </section>
    <aside class="rg-sheet" aria-live="polite" aria-atomic="true">${detail()}</aside>
  </section>`
  const panel = stage.querySelector('.rg-view')
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (!button) return
    if (button.hasAttribute('data-rg-index')) {
      rgSelected = Number(button.dataset.rgIndex)
      for (const el of panel.querySelectorAll('[data-rg-index]')) {
        el.setAttribute('aria-pressed', String(el === button))
      }
      for (const el of panel.querySelectorAll('[data-rg-line]')) {
        el.classList.toggle('rg-active', Number(el.dataset.rgLine) === rgSelected)
      }
      panel.querySelector('.rg-sheet').innerHTML = detail()
    } else if (button.hasAttribute('data-rg-page')) {
      const step = Number(button.dataset.rgPage)
      rgSelected = ((page + step + total) % total) * 6
      renderGraph()
      stage.querySelector(`[data-rg-page="${step}"]`).focus({ preventScroll: true })
    } else if (button.hasAttribute('data-rg-focus')) {
      current = links[rgSelected].name
      renderGraph(true)
      stage.querySelector('.rg-root').focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  })
}
