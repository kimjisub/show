/* compare.js - 전후 짝(.pair)을 나란히, 겹쳐 보기(슬라이더), 바뀐 곳(차이) 세 방식으로 바꿔 본다.

   켜는 법: 두 그림이 픽셀 단위로 맞는 짝에만 data-compare 를 단다.
     <div class="pair" data-compare>
   보는 방식은 페이지 전체의 상태 하나다. 기본은 슬라이더이고, 어느 짝의 막대에서 바꿔도 모든 짝이 함께 바뀐다
   (한 곳만 슬라이더이고 나머지가 나란히면 짝마다 다시 눌러야 하고, 같은 방식으로 견주지 못한다).
   data-compare 의 값(slider, diff)은 더 쓰지 않는다. 짝마다 처음 방식을 따로 정하지 않는다.
   맞는다 = 같은 대상을 같은 범위, 같은 축척으로 뽑아 두 장의 픽셀 크기가 같다.
   두 그림의 naturalWidth/Height 가 다르면 슬라이더와 차이를 끄고 이유를 막대에 적는다.

   - 왼쪽(첫 figure)이 기준(전), 오른쪽(둘째 figure)이 비교 대상(후)이다. 머리 띠(.lab) 글자를 그대로 쓴다.
   - 슬라이더: 마우스를 그림에 올려 움직이면 경계가 따라온다. 손가락은 대고 민다. 그림을 누르면 고른 상태가 되어 방향키(Shift 는 10칸)도 된다.
     경계 왼쪽이 전, 오른쪽이 후다. 그림 요소의 기본 끌기는 막는다(켜 두면 끌기가 pointercancel 로 끊긴다).
     그림 위에는 얇은 경계선만 둔다. 손잡이, 전후 뱃지, 조작 안내 글은 그리지 않는다 - 그림을 가린다. 전과 후는
     그림 위 줄의 왼쪽과 오른쪽 끝에 적는다.
   - 차이: 같은 픽셀은 흐린 회색, 다른 픽셀만 진하게 칠한다. 전에만 진한 것(지운 것)은 빨강, 후에만 진한 것(더한 것)은
     초록, 둘 다 바뀐 것은 자주. 바뀐 픽셀 비율을 막대에 적는다. canvas 를 못 읽는 환경(file:// 로 연 원본 등)에서는
     CSS 차이 합성으로 대신 보여 준다(같으면 검정, 다르면 색).
   - 인쇄할 때는 늘 나란히로 돌아간다. 캡션은 모든 방식에서 그대로 보인다.
   스타일은 이 파일이 스스로 넣는다. 템플릿의 <style> 은 건드리지 않는다. */
(function () {
  var MODE = 'slider', ALL = [];          // 페이지 전체의 보는 방식과 모든 짝
  function setMode(m) { MODE = m; ALL.forEach(function (p) { p(m); }); }
  // 비교 하나가 한 덩어리(.cmp)다. 위 줄에 전, 보는 방식, 후. 그 아래 그림. 맨 아래 캡션. 상자와 띠를 두르지 않는다
  var CSS = `
    .cmp { min-width:0; }
    * + .cmp { margin-top:var(--s-6, 32px); }
    .finding .cmp { margin-top:0; padding:var(--s-4, 16px) var(--s-5, 24px); border-top:1px solid var(--border, #e5e5e0); }
    .cmp .pair { margin:0; padding:0; border:0; }
    .cmp .pair figure { border:0; border-radius:0; background:none; overflow:visible; }
    .cmp .pair figure img { border-radius:8px; box-shadow:0 0 0 1px var(--border, #e5e5e0); }
    .cmp .pair figure .lab { background:none; padding:0 0 8px; font-size:13px; font-weight:600; }
    .cmp .pair figure figcaption { background:none; border:0; padding:10px 0 0; }
    .cmp-bar { display:grid; grid-template-columns:minmax(0,1fr) auto minmax(0,1fr); align-items:center; gap:4px 12px; margin:0 auto 12px; font-size:13px; }
    .cmp-bar > b { font-weight:600; color:var(--text, #16181d); }
    .cmp-bar > b.a { text-align:right; color:var(--accent, #1d4ed8); }
    .cmp-bar.side > b { visibility:hidden; }
    .cmp-seg { display:inline-flex; gap:2px; padding:3px; border-radius:9px; background:color-mix(in srgb, var(--text, #16181d) 6%, transparent); }
    .cmp-seg button { font:500 13px/1 var(--font-body, inherit); padding:7px 12px; border:0; border-radius:6px; background:none; color:var(--text-dim, #6b7078); cursor:pointer; }
    .cmp-seg button:hover { color:var(--text, #16181d); }
    .cmp-seg button[aria-pressed="true"] { background:var(--surface, #fff); color:var(--text, #16181d); box-shadow:0 1px 2px rgba(0,0,0,.12); }
    .cmp-seg button:disabled { opacity:.4; cursor:not-allowed; }
    .cmp-seg button:focus-visible { outline:2px solid var(--accent, #1d4ed8); outline-offset:1px; }
    .cmp-note { grid-column:1 / -1; text-align:center; font-size:12px; color:var(--text-dim, #6b7078); font-variant-numeric:tabular-nums; }
    .cmp-note:empty { display:none; }
    .cmp-note i { display:inline-block; width:8px; height:8px; border-radius:50%; margin:0 5px 0 12px; }
    /* 그림 크기에 붙는다. 세로로 긴 사진은 --img-max 높이에서 멈추고, 위에 얹는 사진과 선이 같은 상자를 쓴다 */
    .cmp-stage { position:relative; width:fit-content; max-width:100%; margin-inline:auto; overflow:hidden; border-radius:8px;
                 box-shadow:0 0 0 1px var(--border, #e5e5e0); user-select:none; -webkit-user-select:none; }
    .cmp-stage img, .cmp-stage canvas { display:block; width:auto; max-width:100%; height:auto; max-height:var(--img-max, 760px); }
    .cmp-stage img { -webkit-user-drag:none; pointer-events:none; }
    .cmp-stage .cmp-top { position:absolute; inset:0; width:100%; height:100%; }
    .cmp-stage.slider { cursor:ew-resize; touch-action:pan-y; }
    .cmp-stage.slider:focus-visible { outline:2px solid var(--accent, #1d4ed8); outline-offset:2px; }
    .cmp-line { position:absolute; top:0; bottom:0; width:2px; margin-left:-1px; background:#fff; box-shadow:0 0 6px rgba(0,0,0,.45); pointer-events:none; }
    @media screen {
      .cmp .pair.cmp-hide-img { grid-template-columns:1fr 1fr; margin-inline:auto; }
      .pair.cmp-hide-img figure > :is(img, .lab) { display:none; }
      .pair.cmp-hide-img figure:last-child figcaption { text-align:right; }
    }
    @media print { .cmp-bar, .cmp-stage { display:none !important; } }`;
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function loaded(img) {
    return new Promise(function (ok) {
      if (img.complete && img.naturalWidth) return ok();
      img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true });
    });
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function labOf(fig, fb) { var l = fig.querySelector('.lab'); return l ? l.textContent.trim() : fb; }

  function setup(pair) {
    var figs = pair.querySelectorAll(':scope > figure');
    if (figs.length !== 2) return;
    var ia = figs[0].querySelector('img'), ib = figs[1].querySelector('img');
    if (!ia || !ib) return;
    var la = labOf(figs[0], '전'), lb = labOf(figs[1], '후');
    var box = el('div', 'cmp'), bar = el('div', 'cmp-bar'), seg = el('div', 'cmp-seg'), stage = el('div', 'cmp-stage');
    stage.hidden = true;
    var btn = {};
    [['side', '나란히'], ['slider', '겹쳐 보기'], ['diff', '바뀐 곳']].forEach(function (m) {
      var b = el('button', null, m[1]); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', function () { setMode(m[0]); });
      seg.appendChild(b); btn[m[0]] = b;
    });
    var before = el('b', 'b'), after = el('b', 'a'), note = el('span', 'cmp-note');
    before.textContent = la; after.textContent = lb;
    bar.append(before, seg, after, note);
    pair.parentNode.insertBefore(box, pair);
    box.append(bar, stage, pair);
    // 위 줄과 캡션의 폭을 그림 폭에 맞춘다. 휴대폰 화면처럼 좁은 그림에서 전과 후가 그림에서 떨어지지 않게 한다
    function fit() {
      var w = stage.hidden ? '' : Math.max(stage.clientWidth, Math.min(340, box.clientWidth)) + 'px';
      bar.style.maxWidth = pair.style.maxWidth = w;
    }
    new ResizeObserver(fit).observe(box);

    var pos = 50, diffCanvas = null, diffRatio = null, diffCss = false, bg = 255;

    function fresh(cls) {               // 모드마다 새 요소로 바꿔 이벤트가 쌓이지 않게 한다
      var ns = el('div', cls); stage.replaceWith(ns); stage = ns;
    }

    function buildSlider() {
      fresh('cmp-stage slider');
      var base = el('img'); base.src = ia.src; base.alt = ia.alt;
      var top = el('img', 'cmp-top'); top.src = ib.src; top.alt = ib.alt;
      base.draggable = top.draggable = false;     // 그림의 기본 끌기가 시작되면 pointercancel 로 끌기가 끊긴다
      var line = el('div', 'cmp-line');
      stage.tabIndex = 0;
      stage.setAttribute('role', 'slider');
      stage.setAttribute('aria-label', la + ' 와 ' + lb + ' 경계');
      stage.setAttribute('aria-valuemin', '0'); stage.setAttribute('aria-valuemax', '100');
      stage.append(base, top, line);
      function apply() {
        top.style.clipPath = 'inset(0 0 0 ' + pos + '%)';
        line.style.left = pos + '%';
        stage.setAttribute('aria-valuenow', String(Math.round(pos)));
      }
      function at(ev) {
        var r = stage.getBoundingClientRect();
        pos = Math.max(0, Math.min(100, (ev.clientX - r.left) / r.width * 100)); apply();
      }
      // 마우스는 올려서 움직이기만 하면 경계가 따라온다. 손가락은 올림이 없으니 대고 민다
      var drag = false;
      stage.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
      stage.addEventListener('pointerdown', function (ev) {
        if (ev.button !== 0) return;
        ev.preventDefault(); drag = true;
        stage.setPointerCapture(ev.pointerId); stage.focus({ preventScroll: true, focusVisible: false }); at(ev);
      });
      stage.addEventListener('pointermove', function (ev) { if (drag || ev.pointerType === 'mouse') at(ev); });
      function end() { drag = false; }
      stage.addEventListener('pointerup', end);
      stage.addEventListener('pointercancel', end);
      stage.addEventListener('lostpointercapture', end);
      stage.addEventListener('keydown', function (ev) {
        var step = ev.shiftKey ? 10 : 1;
        if (ev.key === 'ArrowLeft') pos = Math.max(0, pos - step);
        else if (ev.key === 'ArrowRight') pos = Math.min(100, pos + step);
        else if (ev.key === 'Home') pos = 0;
        else if (ev.key === 'End') pos = 100;
        else return;
        ev.preventDefault(); apply();
      });
      apply();
    }

    function computeDiff() {
      var W = ia.naturalWidth, H = ia.naturalHeight;
      var scale = Math.min(1, 2400 / W);          // 큰 그림은 화면에 필요한 만큼만 줄여 계산한다
      var w = Math.round(W * scale), h = Math.round(H * scale);
      function px(img) {
        var c = document.createElement('canvas'); c.width = w; c.height = h;
        var g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
        return g.getImageData(0, 0, w, h).data;
      }
      var A = px(ia), B = px(ib);                  // file:// 등으로 막히면 여기서 SecurityError
      var out = document.createElement('canvas'); out.width = w; out.height = h;
      var g = out.getContext('2d'), img = g.createImageData(w, h), O = img.data, changed = 0, T = 40;
      for (var i = 0; i < A.length; i += 4) {
        var la_ = (A[i] * 299 + A[i + 1] * 587 + A[i + 2] * 114) / 1000;
        var lb_ = (B[i] * 299 + B[i + 1] * 587 + B[i + 2] * 114) / 1000;
        var d = Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]);
        if (d > T) {
          changed++;
          // 배경에서 더 멀어진 쪽을 「있는」 쪽으로 본다. 배경 밝기는 네 모서리 평균
          var dA = Math.abs(la_ - bg), dB = Math.abs(lb_ - bg);
          if (dB > dA + 25) { O[i] = 48; O[i + 1] = 164; O[i + 2] = 108; }        // 후에만: 초록
          else if (dA > dB + 25) { O[i] = 229; O[i + 1] = 72; O[i + 2] = 77; }   // 전에만: 빨강
          else { O[i] = 142; O[i + 1] = 78; O[i + 2] = 198; }                    // 둘 다 바뀜: 자주
        } else {
          var v = 255 - (255 - la_) * 0.18;         // 같은 곳은 흐린 회색
          O[i] = O[i + 1] = O[i + 2] = v;
        }
        O[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      diffCanvas = out; diffRatio = changed / (w * h);
    }

    function bgOf() {
      var c = document.createElement('canvas'); c.width = ia.naturalWidth; c.height = ia.naturalHeight;
      var g = c.getContext('2d'); g.drawImage(ia, 0, 0);
      var s = 0, pts = [[0, 0], [c.width - 1, 0], [0, c.height - 1], [c.width - 1, c.height - 1]];
      pts.forEach(function (p) { var d = g.getImageData(p[0], p[1], 1, 1).data; s += (d[0] * 299 + d[1] * 587 + d[2] * 114) / 1000; });
      return s / 4;
    }

    function buildDiff() {
      fresh('cmp-stage');
      if (!diffCanvas && !diffCss) {
        try { bg = bgOf(); computeDiff(); } catch (e) { diffCss = true; }
      }
      if (diffCss) {
        var base = el('img'); base.src = ia.src;
        var top = el('img', 'cmp-top'); top.src = ib.src; top.style.mixBlendMode = 'difference';
        stage.style.isolation = 'isolate';
        stage.append(base, top);
        note.textContent = '차이 합성: 같은 곳은 검정, 다른 곳은 색 (이 환경은 픽셀을 읽을 수 없어 단순 합성)';
      } else {
        var c = diffCanvas.cloneNode(); c.getContext('2d').drawImage(diffCanvas, 0, 0);
        stage.appendChild(c);
        note.innerHTML = (diffRatio * 100).toFixed(1) + '% 바뀜<i style="background:#e5484d"></i>빠진 것<i style="background:#30a46c"></i>더한 것<i style="background:#8e4ec6"></i>달라진 것';
      }
    }

    function show(mode) {
      Object.keys(btn).forEach(function (k) { btn[k].setAttribute('aria-pressed', String(k === mode)); });
      bar.classList.toggle('side', mode === 'side');
      if (mode === 'side') { stage.hidden = true; fit(); pair.classList.remove('cmp-hide-img'); note.textContent = aligned ? '' : note.dataset.why; return; }
      stage.hidden = false; pair.classList.add('cmp-hide-img');
      if (mode === 'slider') { note.textContent = ''; buildSlider(); }
      else buildDiff();
      fit();
    }

    var aligned = false, ready = false;
    ALL.push(function (m) {                 // 전역 방식이 바뀌면 불린다. 겹쳐 볼 수 없는 짝은 나란히에 남는다
      if (!ready) return;
      show(aligned ? m : 'side');
    });
    Promise.all([loaded(ia), loaded(ib)]).then(function () {
      aligned = ia.naturalWidth > 0 && ia.naturalWidth === ib.naturalWidth && ia.naturalHeight === ib.naturalHeight;
      ready = true;
      if (!aligned) {
        btn.slider.disabled = btn.diff.disabled = true;
        note.dataset.why = '두 그림의 픽셀 크기가 달라 겹쳐 볼 수 없습니다 (' + ia.naturalWidth + 'x' + ia.naturalHeight + ', ' + ib.naturalWidth + 'x' + ib.naturalHeight + ')';
        show('side'); return;
      }
      show(MODE);
    });
  }

  function init() { document.querySelectorAll('.pair[data-compare]').forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
