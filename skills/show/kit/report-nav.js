// 본문 바로 왼쪽에 목차를 띄워 지금 위치를 보여 준다. 바탕과 테두리 없이 글자만 둔다.
//
// 쓰는 법: 따로 넣지 않는다. render.mjs 가 <main> 의 h2 가 둘 이상인 페이지에 이 스크립트를 넣는다.
//   <main> 의 h2 가 절, 그 절 안의 .finding h3 와 section h3 가 항목이 된다. 목차에 넣지 않을 h2 는 data-nav="skip".
//
// 보이는 것
//   - 절 제목. 지금 보는 절은 진하게 바뀌고 그 안의 항목이 한 줄씩(넘치면 말줄임, 전체는 마우스를 올리면) 펼쳐진다
//   - 다시 열면 「이어 보기」 로 마지막 위치에 돌아간다
// 좁은 화면(1100px 미만)에서는 왼쪽 위 「목차」 버튼이 작은 판을 연다. 인쇄에는 나오지 않는다. 키 [ ] 로 앞뒤 절.
(() => {
  const main = document.querySelector('main');
  if (!main) return;
  const heads = [...main.querySelectorAll('h2')].filter((h) => h.dataset.nav !== 'skip');
  if (heads.length < 2) return;
  const KEY = 'readnav:' + document.title + ':' + location.pathname;
  const saved = JSON.parse(localStorage.getItem(KEY) || '{}');

  const css = document.createElement('style');
  css.textContent = `
    /* 본문을 가운데 두고, 목차가 들어갈 자리가 모자랄 때만 그만큼 민다 */
    body.has-rn { padding-left:clamp(0px, calc(1392px - 100vw), 232px); }
    .rn { position:fixed; top:64px; left:var(--rn-left, 16px); width:var(--rn-w, 200px); max-height:calc(100vh - 128px); overflow-y:auto; z-index:40;
          scrollbar-width:none; font-size:13px; line-height:1.45; color:var(--mute, #6b7078); }
    .rn::-webkit-scrollbar { display:none; }
    .rn ol, .rn ul { list-style:none; margin:0; padding:0; }
    .rn a { display:block; padding:5px 0; color:inherit; text-decoration:none; transition:color .15s; }
    .rn a:hover, .rn .cur > a { color:var(--fg, #16181d); }
    .rn .cur > a { font-weight:600; }
    .rn a:focus-visible, .rn-toggle:focus-visible { outline:2px solid var(--accent, #1d4ed8); outline-offset:2px; border-radius:4px; }
    .rn-sub { display:none; }
    .rn-sec.cur .rn-sub { display:block; margin:2px 0 6px; padding-left:12px; border-left:1px solid var(--line, #e7e7e4); }
    .rn-sub a { padding:3px 0; font-size:12.5px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .rn-sub a.cur { color:var(--fg, #16181d); font-weight:600; }
    .rn-resume { width:100%; margin:0 0 8px; padding:0; border:0; background:none; font:500 12.5px/1.45 var(--font-body, inherit); text-align:left;
                 color:var(--accent, #1d4ed8); cursor:pointer; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .rn-toggle { display:none; }
    @media (max-width:1099px) {
      body.has-rn { padding-left:0; }
      .rn { display:none; top:56px; left:12px; width:min(280px, calc(100vw - 24px)); max-height:70vh; box-sizing:border-box; padding:10px 16px;
            background:var(--surface, #fff); border:1px solid var(--line, #e7e7e4); border-radius:12px; box-shadow:0 8px 28px rgba(0,0,0,.12); font-size:14px; }
      .rn.open { display:block; }
      .rn a { padding:8px 0; }
      .rn-toggle { display:block; position:fixed; top:12px; left:12px; z-index:41; font:500 13px/1 var(--font-body, inherit); font-variant-numeric:tabular-nums; white-space:nowrap;
                   padding:9px 14px; border-radius:99px; border:1px solid var(--line, #e7e7e4); background:var(--surface, #fff); color:var(--fg, #16181d); box-shadow:0 2px 10px rgba(0,0,0,.06); cursor:pointer; }
    }
    @media print { .rn, .rn-toggle { display:none !important; } body.has-rn { padding-left:0; } }`;
  document.head.appendChild(css);

  // 절마다 그 범위 안의 사진, 글자 수와 항목(h3)을 모은다. h2 들이 형제가 아니어도 문서 순서로 가른다.
  heads.forEach((h, i) => { if (!h.id) h.id = 'sec-' + (i + 1); });
  const order = (a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING;
  const sectionOf = (el) => { let k = -1; heads.forEach((h, i) => { if (h === el || order(h, el)) k = i; }); return k; };
  const secs = heads.map((h) => {
    const title = h.textContent.replace(h.querySelector('.n')?.textContent || '', '').trim();
    return { h, title, subs: [] };
  });
  main.querySelectorAll('.finding h3, section h3').forEach((el, j) => {
    const k = sectionOf(el); if (k < 0) return;
    if (!el.id) el.id = 'item-' + (j + 1);
    const n = el.querySelector('.n')?.textContent.trim() || '';
    secs[k].subs.push({ el, text: el.textContent.replace(n, '').trim() });
  });
  const nav = document.createElement('nav');
  nav.className = 'rn';
  nav.setAttribute('aria-label', '목차');
  nav.innerHTML = '<ol class="rn-list"></ol>';
  const list = nav.querySelector('.rn-list');
  secs.forEach((s, i) => {
    const li = document.createElement('li');
    li.className = 'rn-sec';
    li.innerHTML = `<a href="#${s.h.id}"></a>`;
    li.firstChild.textContent = s.title;
    if (s.subs.length) {
      const ul = document.createElement('ul');
      ul.className = 'rn-sub';
      s.subs.forEach((sub) => {
        const a = document.createElement('a'); a.href = '#' + sub.el.id; a.title = sub.text;
        a.textContent = sub.text;
        const it = document.createElement('li'); it.appendChild(a); ul.appendChild(it);
      });
      li.appendChild(ul);
    }
    s.li = li;
    list.appendChild(li);
  });
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'rn-toggle';
  document.body.prepend(nav);
  nav.after(toggle);
  document.body.classList.add('has-rn');
  // 본문 바로 왼쪽에 띄운다. 본문 폭을 바꾼 페이지에서도 붙어 있게 본문 자리를 재서 놓는다
  // 제목이 짧으면 목차 폭도 줄여 본문에 붙인다. 지금 절이 바뀌어도 자리가 흔들리지 않게 폭은 가장 긴 제목(진한 글자)으로 한 번 정한다
  const place = () => {
    if (innerWidth < 1100) return;
    const w = +nav.dataset.w || 200;
    nav.style.setProperty('--rn-w', w + 'px');
    nav.style.setProperty('--rn-left', Math.max(16, Math.round(main.getBoundingClientRect().left) - w - 8) + 'px');
  };
  const measure = () => {
    const g = document.createElement('canvas').getContext('2d');
    g.font = '600 13px ' + getComputedStyle(nav).fontFamily;
    const longest = Math.max(...secs.map((s) => g.measureText(s.title).width));
    nav.dataset.w = secs.some((s) => s.subs.length) ? 200 : Math.min(200, Math.ceil(longest) + 6);
    place();
  };
  measure();
  document.fonts?.ready.then(measure);
  new ResizeObserver(place).observe(document.body);
  document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('.rn, .rn-toggle')) { nav.classList.remove('open'); paint(); } });
  toggle.addEventListener('click', () => { nav.classList.toggle('open'); paint(); });
  nav.addEventListener('click', (e) => { if (e.target.closest('a') && innerWidth < 1100) { nav.classList.remove('open'); paint(); } });

  let cur = -1;
  const save = () => localStorage.setItem(KEY, JSON.stringify({ at: cur, y: Math.round(scrollY) }));
  function paint() {
    toggle.textContent = nav.classList.contains('open') ? '닫기' : `목차 ${cur + 1 || 1} / ${secs.length}`;
  }
  function onScroll(initial) {
    let k = 0;
    secs.forEach((s, i) => {
      const top = s.h.getBoundingClientRect().top + scrollY;
      if (top <= scrollY + 140) k = i;
    });
    if (k !== cur) {
      secs[cur]?.li.classList.remove('cur');
      cur = k;
      secs[cur].li.classList.add('cur');
      const li = secs[cur].li; // 목차 안에서만 민다. scrollIntoView 는 본문까지 움직일 수 있다
      if (li.offsetTop < nav.scrollTop) nav.scrollTop = li.offsetTop;
      else if (li.offsetTop + li.offsetHeight > nav.scrollTop + nav.clientHeight) nav.scrollTop = li.offsetTop + li.offsetHeight - nav.clientHeight;
    }
    const subs = secs[cur].subs;
    let sk = -1;
    subs.forEach((sub, j) => { if (sub.el.getBoundingClientRect().top <= 160) sk = j; });
    secs[cur].li.querySelectorAll('.rn-sub a').forEach((a, j) => a.classList.toggle('cur', j === sk));
    paint();
    if (initial !== true) save();
  }
  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; onScroll(); }); } }, { passive: true });
  addEventListener('resize', () => onScroll());

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select, [contenteditable]') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key !== '[' && e.key !== ']') return;
    const next = Math.min(secs.length - 1, Math.max(0, cur + (e.key === ']' ? 1 : -1)));
    secs[next].h.scrollIntoView({ behavior: 'smooth' });
  });

  // 다시 열었을 때 마지막 위치로 돌아갈 길을 준다. 주소에 #이 있으면 그쪽이 우선이다
  if (!location.hash && saved.y > innerHeight && saved.at >= 0 && secs[saved.at]) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'rn-resume';
    b.textContent = `이어 보기: ${secs[saved.at].title}`;
    b.addEventListener('click', () => { scrollTo({ top: saved.y, behavior: 'smooth' }); b.remove(); });
    nav.prepend(b);
  }

  onScroll(true);
})();
