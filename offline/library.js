// Collection covers are editorial pointers. Open the original Wiki page for the full story.
function renderLibrary() {
  const worlds = [
    [
      '校园',
      '校园宇宙',
      'CAMPUS',
      '古一',
      '#df9d45',
      '一条深夜朋友圈，够损友们笑到第二天。古一老师一开口，家长也要到场。',
      '校园宇宙/README',
    ],
    [
      '常规',
      '复联整活',
      'AVENGERS',
      '钢铁侠',
      '#ec6055',
      '手套戴好，响指还没打，复联已经想出了新招。等等，蚁人呢？',
      '常规宇宙/README',
    ],
    [
      '日常',
      '日常宇宙',
      'DAILY LIFE',
      'MJ与胖蜘蛛侠',
      '#508fe8',
      '从 67 广场逛到 67 餐厅。想吃顿安稳饭，先弄清店里那套规矩。',
      '日常宇宙/README',
    ],
    [
      'CP',
      '灭霸与浩克',
      'PARTNERS',
      '绿巨人',
      '#7db956',
      '有的故事从健身房开始。到了疯狂渊渊的连载里，两个人已经有了女儿卡魔拉。',
      '灭霸与绿巨人宇宙/README',
    ],
    [
      '饥饿站台',
      '饥饿站台',
      'PLATFORM',
      '小浣熊',
      '#dc7547',
      '满桌饭菜从上往下送。在一个版本里，第 67 层的火箭等来的却是当头一盘子。',
      '饥饿站台宇宙/README',
    ],
    [
      '跨界',
      '跨宇宙与客串',
      'CROSSOVER',
      '奇异博士',
      '#9282d4',
      '熟悉的脸，陌生的世界。灭霸穿越后才知道，眼前这位古一从没教过他。',
      '跨宇宙与客串',
    ],
  ]
  const memes = [
    ['这下玩大了', '小浣熊', '#e78f43', '哪次没玩大？'],
    ['蚁人去哪了', '蚁人', '#d94743', '往毕业照后排看看。'],
    ['家长姓名接龙', '灭建国', '#9274cf', '灭建国是谁的爸爸？'],
    ['其他时间线', '洛基', '#599f89', '博士还看过多少种结局？'],
  ]
  const trails = [
    ['毕业照里多了谁', '从球场围网到扎啤67班', 'sources/R376.md'],
    ['长大后还叫扎啤吗', '查手机的秘密，饭桌上才揭晓', 'sources/R390.md'],
    ['杜姆押题准不准', '押中了 B 卷，古一却发了 C 卷', 'sources/R391.md'],
    ['「扎啤」到底在说谁', '短剧对白与词源猜测', 'sources/R219.md'],
    ['MJ 宇宙从哪儿来', '胖蜘蛛侠、校园与 67 餐厅', 'docs/MJ_HISTORY.md'],
    ['同一个梗，不同拍法', '热点视频时间线', 'docs/MJ_TRENDS.md'],
    ['从宿舍到世界末日', '校园作者系列', 'universes/校园宇宙/作者系列.md'],
    ['名字能写进家谱吗', '辈分待核的名字', 'relationships/待核对姓名.md'],
    ['原片与评论', '全部来源索引', 'sources/README.md'],
  ]
  function heading(title, subtitle, label, path) {
    return `<div class="lib-heading">
      <h1>${title}</h1><span>${subtitle}</span>
      <button data-doc="${path}">${icon('list')}${label}</button>
    </div>`
  }
  function artwork(name) {
    return `<span class="lib-art" aria-hidden="true">${pic(name)}</span>`
  }
  function universe([id, title, en, hero, tint, description, path], i) {
    const count = names.filter((n) => people[n].worlds.includes(id)).length
    const page = `universes/${path}.md`
    return `<article class="lib-issue lib-world" style="--lib-color:${tint}">
      <button data-doc="${page}" class="lib-cover">
        ${artwork(hero)}
        <span class="lib-index"><b>0${i + 1}</b>${en}</span>
        <strong>${title}</strong>
        <span class="lib-copy">${description}</span>
        <span class="lib-caption">${icon('book')}阅读设定</span>
      </button>
      <button class="lib-people" data-world="${id}" aria-label="查看${title}的 ${count} 位相关人物">相关人物 <b>${count}</b> ${icon('arrow')}</button>
    </article>`
  }
  function meme([title, hero, tint, quote], i) {
    return `<button class="lib-issue lib-quote" style="--lib-color:${tint}" data-doc="memes/${title}.md">
      ${artwork(hero)}
      <span class="lib-index"><b>0${i + 1}</b></span>
      <strong>${title}</strong>
      <span class="lib-copy">${quote}${icon('arrow')}</span>
    </button>`
  }
  function archive() {
    const stories = Object.keys(docs)
      .filter(
        (path) =>
          path.startsWith('universes/') && path.includes('/patterns/') && !path.endsWith('/README.md'),
      )
      .sort((a, b) => a.localeCompare(b, 'zh-Hans'))
    return `${heading('经典梗库', 'MEME ARCHIVE', '梗与口头禅', 'memes/README.md')}
      <div class="lib-posters">${memes.map(meme).join('')}</div>
      <div class="lib-reading">
        <section>
          <h2>故事模式 <small>${stories.length}</small></h2>
          <div class="lib-stories">${stories
            .map((path) => {
              const category = path.split('/')[1].replace('patterns', '共用').replace(/宇宙$/, '')
              return `<button data-doc="${esc(path)}"><small>${esc(category)}</small><span>${esc(docs[path].title)}</span>${icon('right')}</button>`
            })
            .join('')}
          <button data-doc="universes/patterns/README.md" class="lib-catalogue">${icon('book')}故事模式索引${icon('arrow')}</button>
          </div>
        </section>
        <section>
          <h2>追梗笔记</h2>
          <div class="lib-trails">${trails
            .map(
              ([title, desc, path]) =>
                `<button data-doc="${path}"><span>${title}<small>${desc}</small></span>${icon('arrow')}</button>`,
            )
            .join('')}</div>
        </section>
      </div>`
  }
  stage.innerHTML = `<section class="lib-page"><div class="lib-shell">${
    view === 'worlds'
      ? heading('多元宇宙', 'MULTIVERSE', '分支索引', 'universes/README.md') +
        `<div class="lib-worlds">${worlds.map(universe).join('')}</div>`
      : archive()
  }</div></section>`
}
