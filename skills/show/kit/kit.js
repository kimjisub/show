// One block scope, so the kit's names never clash with a page's own script.
// show: visual-explainer 의 kit.js 에서 함께 밝히기, 단계 넘기기, 전후 짝 쌓기, 사진 크게 보기를 쓴다. 등장 움직임, 흐르는 점, 답 보내기는 없다.
{
// Linked highlighting: hovering any [data-ref], or focusing a prose term or button, lights every element that shares a ref.
// Hover wins while it lasts; when it ends, the focused element's selection comes back.
const linked = [...document.querySelectorAll('[data-ref]')], refs = (el) => el.dataset.ref.split(' ');
let hovered = null, focused = null;
const paint = () => {
  const keys = (hovered || focused)?.dataset.ref.split(' ') ?? [];
  for (const t of linked) t.classList.toggle('is-lit', refs(t).some((k) => keys.includes(k)));
  for (const svg of document.querySelectorAll('svg')) svg.classList.toggle('has-lit', !!svg.querySelector('.is-lit'));
};
for (const el of linked) {
  el.addEventListener('pointerenter', () => { hovered = el; paint(); });
  el.addEventListener('pointerleave', () => { hovered = null; paint(); });
  el.addEventListener('focus', () => { focused = el; paint(); });
  el.addEventListener('blur', () => { focused = null; paint(); });
}

// Stepper / scene player. Range and Play are optional: a plain stepper needs only data-go buttons.
for (const root of document.querySelectorAll('.ve-steps')) {
  const parts = [...root.querySelectorAll('[data-s]')], caps = [...root.querySelectorAll('.ve-cap li')];
  const range = root.querySelector('input[type=range]'), play = root.querySelector('[data-play]');
  const n = caps.length; let i = 0, timer = null;
  if (range) range.max = n - 1;
  const show = (k) => {
    i = Math.max(0, Math.min(n - 1, k));
    root.classList.remove('is-still');
    // data-s lists the steps a part takes part in: it appears at the first ("0" = from the start) and is .now on each.
    for (const el of parts) { const s = el.dataset.s.trim().split(' ').map(Number); el.classList.toggle('on', s[0] <= i + 1); el.classList.toggle('now', s.includes(i + 1)); }
    caps.forEach((c, j) => c.hidden = j !== i);
    root.classList.toggle('is-full', i === n - 1);
    root.dispatchEvent(new Event('ve:step'));
    if (range) range.value = i;
  };
  const stop = () => { clearInterval(timer); timer = null; if (play) play.textContent = '재생'; };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { stop(); show(i + +b.dataset.go); } });
  range?.addEventListener('input', () => { stop(); show(+range.value); });
  play?.addEventListener('click', () => {
    if (timer) return stop();
    if (i === n - 1) show(0);
    play.textContent = '멈춤';
    timer = setInterval(() => (i < n - 1 ? show(i + 1) : stop()), 3500);
  });
  show(n - 1); // open on the full picture; Play replays from step 1
  root.classList.add('is-still'); // same task as show(), so the last token never starts until the reader steps
  addEventListener('beforeprint', () => { show(n - 1); root.classList.add('is-still'); }); // print shows the end state
}

// A capture's own width in CSS px: data-scale="2" marks a 2x capture, and 2200px or wider counts as one.
const own = (img) => img.naturalWidth / (+img.dataset.scale || (img.naturalWidth >= 2200 ? 2 : 1));

// A pair whose captures would draw under half their own width side by side (two full screens) stacks, one to a row,
// so each gets the whole column; cropped captures stay side by side. Rechecked as images load and the width changes.
const pairs = [...document.querySelectorAll('.pair')];
const stack = () => {
  for (const pair of pairs) {
    const imgs = [...pair.querySelectorAll(':scope > figure img')].filter((i) => i.naturalWidth);
    const col = (pair.clientWidth - parseFloat(getComputedStyle(pair).columnGap || 0)) / 2;
    pair.classList.toggle('stack', imgs.some((i) => col < own(i) * 0.5));
  }
};
if (pairs.length) {
  stack();
  for (const img of document.querySelectorAll('.pair img')) if (!img.complete) img.addEventListener('load', stack, { once: true });
  new ResizeObserver(stack).observe(document.querySelector('main') || document.body);
}

// A photo still drawn well under its own size (a phone, a side panel) opens at that size on click, so its text can be
// read; Esc or a click closes it.
const zoomable = (t) => t instanceof HTMLImageElement && t.naturalWidth && t.closest('main figure') && !t.closest('a, .cmp-stage') && t.clientWidth < own(t) * 0.8;
document.addEventListener('pointerover', (e) => { if (e.target instanceof HTMLImageElement) e.target.style.cursor = zoomable(e.target) ? 'zoom-in' : ''; });
document.addEventListener('click', (e) => {
  const img = e.target;
  if (!zoomable(img)) return;
  const box = document.createElement('div');
  box.className = 've-zoom';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', img.alt || 'image');
  const big = new Image();
  big.src = img.currentSrc;
  big.alt = img.alt;
  big.style.width = `${own(img)}px`;
  box.append(big);
  const close = () => { box.remove(); removeEventListener('keydown', esc); };
  const esc = (k) => { if (k.key === 'Escape') close(); };
  box.addEventListener('click', close);
  addEventListener('keydown', esc);
  document.body.append(box);
});

// Last statement: kit/look.mjs reads this to tell that the whole script ran.
document.documentElement.dataset.veKit = "ready";
}
