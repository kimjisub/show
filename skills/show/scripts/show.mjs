#!/usr/bin/env node
// show 공용 공간 - 이 기기에서 여러 세션이 만든 페이지를 로컬 서버 하나가 경로로 나눠 서빙한다. 정적 파일만 낸다.
// 기기마다 자기 서버 하나를 둔다. 그 서버를 바깥(다른 기기, 휴대폰)에 어떻게 내보낼지는 그 환경이 정하고, 정한 주소만 config public 으로 알려 준다.
//
// 사용
//   node show.mjs ensure                       서버가 떠 있는지 보고, 없으면 띄운다. 주소를 낸다
//   node show.mjs publish <렌더한.html | 폴더> [--id <id>] [--project <이름>] [--replaces <옛 id>]
//                                              공용 공간에 올린다. 같은 id 로 다시 올리면 페이지만 바뀐다
//     폴더면 index.html 과 그 아래 파일을 함께 올린다(화면 캔버스). 끼운 캔버스(<ve-canvas>), render --pdf 의 PDF 와 옆에 있는 같은 이름의 PNG 도 함께 올린다
//     프로젝트는 --project, 없으면 파일 폴더의 git 저장소, 그다음 지금 폴더(cwd)의 git 저장소 이름이다. 둘 다 아니면 폴더 이름을 쓰고 WARN 을 낸다
//     --replaces 는 같은 주제의 새 판을 다른 id 로 올릴 때 옛 판을 잇는다. 옛 판 머리에 새 판 띠가 붙고 목록에는 최신 판만 보인다
//   node show.mjs list                         페이지 목록
//   node show.mjs note --hook                  Claude Code 의 UserPromptSubmit 훅용. 세션 첫 발화에 그림 건네는 법을 한 줄 싣고
//                                              (Orca 직접 채팅이면 ::orca-visual, 아니면 PNG 마크다운 이미지), 넛지가 적어 둔 약한 신호를 다음 발화에 한 줄로 싣는다.
//                                              무엇이 실패해도 exit 0 으로 조용히 끝난다(발화를 막지 않는다)
//   node show.mjs nudge install|uninstall|status [--settings <파일>]...
//                                              답을 끝내기 전에 그림이 받을 답인지 세어 한 번 돌려보내는 Stop 훅을 그 settings 에 켜고 끈다(기본은
//                                              $CLAUDE_CONFIG_DIR 또는 ~/.claude 의 settings.json). 고른 기기만 켠다. 원본은 .bak-show-nudge-<시각> 로 남긴다
//   node show.mjs nudge --hook                 Stop 훅 본체. 같은 단위 값 셋, 숫자 화살표 둘, 묻지 않는 긴 완료 보고, 아스키 그림만 막고,
//                                              길이, 번호 단계, 넓은 표 같은 약한 신호는 적어 두었다가 note --hook 이 다음 발화에 한 줄로 싣는다. 알림으로 시작한 턴은 건너뛴다.
//                                              그림이나 show 링크가 이미 있으면, stop_hook_active 면, SHOW_NUDGE=off 면 그냥 끝낸다
//   node show.mjs nudge check [파일]           글 하나(없으면 stdin)를 세어 판정만 낸다(nudge 는 막기, hint 는 다음 발화 알림)
//   node show.mjs surface                      이 세션이 어떤 화면으로 보이는지 낸다. 터미널이 있으면 COLUMNS(칸 수)도 낸다. SURFACE orca-chat(Orca 채팅 보기), orca-cli(Orca 터미널 보기),
//                                              terminal(Orca 밖). 셋 다 그림은 PNG 를 마크다운 이미지로 붙인다. orca-native-chat(Orca 채팅 세션)만 ::orca-visual
//   node show.mjs service install|uninstall|status [--print]
//                                              서버를 기기 서비스로 상주시킨다(macOS launchd, 리눅스 systemd --user). 재부팅 뒤에도 링크가 열린다.
//                                              install 은 떼어 띄운 서버가 포트를 잡고 있으면 그 PID 를 끄고 서비스로 넘긴다. --print 는 쓸 파일만 보인다.
//                                              이 파일과 node 의 경로가 서비스에 박힌다. 스킬 폴더를 옮기거나, 플러그인을 갱신하거나, node 버전을 바꾸면 다시 install 한다
//   node show.mjs archive <id>                 페이지를 archive/ 로 옮긴다
//   node show.mjs setup [--service]            이 기기를 한 번 갖춘다. <SHOW_HOME>/work, maps 를 만들고, playwright 를 <SHOW_HOME> 에 한 번 깔아
//                                              어느 작업 폴더에서든 렌더와 찍기가 돌게 하고, 서버와 바깥 주소(config public)를 확인한다. --service 면 상주시킨다
//   node show.mjs work <주제>                  작업 폴더 <SHOW_HOME>/work/<YYYYMMDD>-<주제>/ 를 만들고 경로를 낸다. 원본, 재료, 렌더 결과를 여기 둔다
//   node show.mjs map save <프로젝트> <지도.src.html> | list | path <프로젝트>
//                                              프로젝트 지도를 <SHOW_HOME>/maps/<프로젝트>.src.html 에 둔다. 보고서는 <ve-map project mark> 로
//                                              끼우고 이번에 바뀐 상자만 칠한다. 지도는 첫 <figure data-map> 하나에 상자마다 data-node="id"
//   node show.mjs config public <주소|->       환경이 이 서버를 바깥에 내보낸 주소를 기억한다(publish 가 PUBLIC 줄로 낸다). - 는 지운다
//   node show.mjs serve                        서버를 앞에서 띄운다(ensure 가 뒤에서 부르는 것)
//
// 환경변수
//   SHOW_HOME  공용 공간(기본 ~/.show)   SHOW_PORT  서버 포트(기본 4580, 127.0.0.1 에만 묶는다)
//   SHOW_PUBLIC_URL  config public 대신 쓰는 바깥 주소(선택)
//
// 공용 공간
//   <SHOW_HOME>/pages/<id>/index.html   페이지      meta.json   제목, 프로젝트, 올린 곳, 시각
//   <SHOW_HOME>/config.json             config public 으로 정한 바깥 주소   server.log   서버 기록
//
// 주의
//   - id 는 소문자 영문, 숫자, - 만(기본은 <프로젝트>-<파일 이름>). 다른 세션의 페이지와 겹치지 않게 프로젝트를 앞에 둔다
//   - 서버는 하나다. 포트를 이미 다른 프로그램이 쓰면 띄우지 않고 실패를 알린다. 보고서마다 서버를 따로 띄우지 않는다
//   - 올리기는 같은 출처의 요청만 받는다(다른 사이트가 브라우저를 통해 페이지를 바꾸지 못하게)
import http from 'node:http';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import os from 'node:os';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HOME = process.env.SHOW_HOME || path.join(os.homedir(), '.show');
const PORT = +(process.env.SHOW_PORT || 4580);
const BASE = `http://127.0.0.1:${PORT}`;
const ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const PAGES = path.join(HOME, 'pages');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const readJson = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return d; } };
const writeJson = (f, v) => { const t = `${f}.${process.pid}.tmp`; fs.writeFileSync(t, `${JSON.stringify(v, null, 2)}\n`); fs.renameSync(t, f); };
const config = () => readJson(path.join(HOME, 'config.json'), {});
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- 서버 ---------- */

function pages() {
  if (!fs.existsSync(PAGES)) return [];
  return fs.readdirSync(PAGES).filter((d) => ID.test(d) && fs.existsSync(path.join(PAGES, d, 'index.html')))
    .map((id) => ({ id, ...readJson(path.join(PAGES, id, 'meta.json'), {}) }))
    .sort((a, b) => String(b.updated).localeCompare(String(a.updated)));
}

function body(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on('data', (c) => { n += c.length; if (n > limit) { reject(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
// 브라우저가 보내는 쓰기는 같은 출처여야 한다. CLI 는 Origin 이 없다
function sameOrigin(req) {
  const o = req.headers.origin;
  if (!o) return true;
  try { const h = new URL(o).host; return [req.headers.host, req.headers['x-forwarded-host']].filter(Boolean).some((x) => x.split(',')[0].trim() === h); } catch { return false; }
}
const send = (res, code, data, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(typeof data === 'string' || Buffer.isBuffer(data) ? data : JSON.stringify(data));
};

// --replaces 로 이어진 판의 가장 새 판. 고리가 생겨도 멈춘다
function latest(id) {
  const seen = new Set([id]);
  for (let next = readJson(path.join(PAGES, id, 'meta.json'), {}).replacedBy; next && !seen.has(next) && fs.existsSync(path.join(PAGES, next, 'index.html')); next = readJson(path.join(PAGES, next, 'meta.json'), {}).replacedBy) { seen.add(next); id = next; }
  return id;
}
// 옛 판을 열면 맨 위에 새 판으로 가는 띠를 붙인다. 파일은 그대로 두고 서빙할 때만 넣는다
// 이미지 페이지(<html data-image>)는 폭 1400px 그림이라 휴대폰에서 그림째로 줄여 보인다. render 가 같은 값을 넣지만,
// 그 전에 올린 페이지는 휴대폰 폭으로 다시 깔려 글자가 칸에 끼므로 내보낼 때 바꾼다. 파일은 고치지 않는다
function asPicture(html) {
  const tag = html.match(/<html\b[^>]*>/i)?.[0] ?? '';
  return /\sdata-image\b/i.test(tag) ? html.replace(/<meta\b[^>]*\bname\s*=\s*["']viewport["'][^>]*>/i, '<meta name="viewport" content="width=1400">') : html;
}

function withBanner(html, id) {
  const to = latest(id);
  if (to === id) return html;
  const title = readJson(path.join(PAGES, to, 'meta.json'), {}).title || to;
  const bar = `<div data-show-replaced style="position:sticky;top:0;z-index:9999;background:#fff4d6;border-bottom:1px solid #e8c770;padding:10px 16px;font:600 14px/1.5 -apple-system,'Apple SD Gothic Neo',sans-serif;color:#17181c">이 페이지는 옛 판입니다. 새 판: <a href="../${to}/" style="color:#2448c8">${esc(title)}</a></div>`;
  return /<body[^>]*>/i.test(html) ? html.replace(/<body[^>]*>/i, (m) => m + bar) : bar + html;
}

function indexHtml() {
  const all = pages();
  // 다른 판에 밀린 페이지는 목록에서 접고, 최신 판 줄에 옛 판으로 단다
  const older = new Map();
  for (const p of all) if (p.replacedBy) { const to = latest(p.id); if (!older.has(to)) older.set(to, []); older.get(to).push(p); }
  const list = all.filter((p) => !p.replacedBy || latest(p.id) === p.id);
  const groups = new Map();
  for (const p of list) { const k = p.project || '(프로젝트 없음)'; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(p); }
  const rows = [...groups].map(([proj, ps]) => `<h2>${esc(proj)}</h2><table><tr><th>페이지</th><th>올린 때</th></tr>${ps.map((p) =>
    `<tr><td><a href="p/${p.id}/">${esc(p.title || p.id)}</a><small>${esc(p.id)}${p.host ? ` - ${esc(p.host)}` : ''}</small>${older.has(p.id) ? `<small>옛 판: ${older.get(p.id).map((o) => `<a href="p/${o.id}/">${esc(o.id)}</a>`).join(', ')}</small>` : ''}</td><td>${esc(p.updated ? new Date(p.updated).toLocaleString('sv-SE').slice(0, 16) : '')}</td></tr>`).join('')}</table>`).join('');
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>show</title><style>
body{margin:0;background:#f4f4f2;color:#17181c;font:15px/1.6 "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo",sans-serif;word-break:keep-all}
main{max-width:960px;margin:0 auto;padding:40px 18px 80px}h1{font-size:24px;margin:0 0 4px}p.m{color:#5f6470;margin:0 0 28px;font-size:13px}
h2{font-size:15px;margin:28px 0 8px;color:#5f6470}table{width:100%;border-collapse:collapse;background:#fff;border:1px solid #e3e4e8;border-radius:10px;overflow:hidden}
th,td{text-align:left;padding:9px 12px;border-bottom:1px solid #e3e4e8;vertical-align:top}th{font-size:12px;color:#5f6470;font-weight:600}
tr:last-child td{border-bottom:0}td small{display:block;color:#5f6470;font-size:12px}a{color:#17181c;font-weight:600}
</style></head><body><main><h1>show</h1><p class="m">페이지 ${list.length}개</p>${rows || '<p>아직 올린 페이지가 없습니다.</p>'}</main></body></html>`;
}

async function handle(req, res) {
  const u = new URL(req.url, 'http://x');
  const parts = u.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  if (req.method === 'GET' && u.pathname === '/') return send(res, 200, indexHtml(), 'text/html; charset=utf-8');
  if (req.method === 'GET' && u.pathname === '/api/health') return send(res, 200, { app: 'show', version: 1, home: HOME, pages: pages().length });
  if (parts[0] === 'p' && ID.test(parts[1] ?? '')) {
    const dir = path.join(PAGES, parts[1]);
    if (parts.length === 2 && !u.pathname.endsWith('/')) { res.writeHead(301, { location: `${parts[1]}/` }); return res.end(); }
    const file = parts.length === 2 ? 'index.html' : parts.slice(2).join('/');
    // replies/ 는 4.0 전의 페이지가 받은 답이다. 바깥에 내지 않는다
    if (file.includes('..') || /^(meta\.json|replies)/.test(file)) return send(res, 404, { error: 'not found' });
    const f = path.join(dir, file);
    if (!fs.existsSync(f) || !fs.statSync(f).isFile()) return send(res, 404, '없는 페이지입니다', 'text/plain; charset=utf-8');
    const type = { html: 'text/html; charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', svg: 'image/svg+xml', json: 'application/json', css: 'text/css; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf', pdf: 'application/pdf' }[f.split('.').pop().toLowerCase()] || 'application/octet-stream';
    if (file === 'index.html') return send(res, 200, withBanner(asPicture(fs.readFileSync(f, 'utf8')), parts[1]), type);
    return send(res, 200, fs.readFileSync(f), type);
  }
  if (u.pathname === '/api/pages' && req.method === 'GET') return send(res, 200, { pages: pages() });
  if (parts[0] === 'api' && parts[1] === 'pages' && ID.test(parts[2] ?? '')) {
    const id = parts[2], dir = path.join(PAGES, id);
    if (req.method !== 'GET' && !sameOrigin(req)) return send(res, 403, { error: 'cross-origin write' });
    // 올리기: 본문은 렌더한 HTML, 메타는 쿼리
    if (parts.length === 3 && req.method === 'PUT') {
      const html = (await body(req, 80 * 1024 * 1024)).toString('utf8');
      if (!/<html[\s>]/i.test(html)) return send(res, 400, { error: 'not html' });
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      const old = readJson(path.join(dir, 'meta.json'), {});
      const now = new Date().toISOString();
      delete old.asks;
      const meta = { ...old, id, title: (html.match(/<title>([^<]*)<\/title>/i)?.[1] || id).trim(),
        project: u.searchParams.get('project') || old.project || '', host: u.searchParams.get('host') || old.host || '', cwd: u.searchParams.get('cwd') || old.cwd || '',
        created: old.created || now, updated: now };
      // 같은 주제의 옛 판을 잇는다. 옛 판의 meta 에 새 판을 적고, 새 판에는 옛 판 목록을 남긴다
      const from = u.searchParams.get('replaces');
      if (from && ID.test(from) && from !== id && fs.existsSync(path.join(PAGES, from, 'meta.json'))) {
        const fm = readJson(path.join(PAGES, from, 'meta.json'), {});
        writeJson(path.join(PAGES, from, 'meta.json'), { ...fm, replacedBy: id });
        meta.replaces = [...new Set([...(old.replaces || []), from])];
      }
      delete meta.replacedBy; // 다시 올린 판은 최신이다
      writeJson(path.join(dir, 'meta.json'), meta);
      return send(res, 200, { ok: true, id, path: `/p/${id}/`, meta });
    }
    // 폴더로 올린 페이지의 나머지 파일과 PDF, PNG. index.html 을 먼저 올린 뒤에만 받는다
    if (parts[3] === 'files' && parts.length > 4 && req.method === 'PUT') {
      if (!fs.existsSync(path.join(dir, 'index.html'))) return send(res, 404, { error: 'no such page' });
      const rel = parts.slice(4).join('/');
      if (rel.includes('..') || /^(meta\.json|replies|index\.html)/.test(rel)) return send(res, 400, { error: 'bad path' });
      const f = path.join(dir, rel);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, await body(req, 80 * 1024 * 1024));
      return send(res, 200, { ok: true });
    }
    if (!fs.existsSync(path.join(dir, 'index.html'))) return send(res, 404, { error: 'no such page' });
    if (parts.length === 3 && req.method === 'GET') return send(res, 200, readJson(path.join(dir, 'meta.json'), {}));
    if (parts[3] === 'archive' && req.method === 'POST') {
      const to = path.join(HOME, 'archive', `${id}-${Date.now()}`);
      fs.mkdirSync(path.dirname(to), { recursive: true }); fs.renameSync(dir, to);
      return send(res, 200, { ok: true, archived: to });
    }
  }
  send(res, 404, { error: 'not found' });
}

function serve() {
  fs.mkdirSync(PAGES, { recursive: true });
  const server = http.createServer((req, res) => handle(req, res).catch((e) => { try { send(res, 500, { error: e.message }); } catch {} }));
  server.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `포트 ${PORT} 를 이미 쓰고 있습니다` : e.message); process.exit(1); });
  server.listen(PORT, process.env.SHOW_BIND || '127.0.0.1', () => console.log(`show 서버 ${BASE} home=${HOME}`));
}

/* ---------- CLI ---------- */

const api = async (p, opts = {}) => {
  const r = await fetch(BASE + p, opts);
  const t = await r.text();
  let j; try { j = JSON.parse(t); } catch { j = { error: t }; }
  if (!r.ok) throw new Error(`${r.status} ${j.error || ''}`);
  return j;
};
const healthy = async () => { try { return (await api('/api/health')).app === 'show'; } catch { return false; } };
const publicBase = () => (process.env.SHOW_PUBLIC_URL || config().public || '').replace(/\/$/, '');

async function ensure() {
  if (await healthy()) return true;
  fs.mkdirSync(HOME, { recursive: true });
  const log = fs.openSync(path.join(HOME, 'server.log'), 'a');
  // 내 셸이 끝나도 남도록 떼어 띄운다(부모가 1 이 된다)
  spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve'], { detached: true, stdio: ['ignore', log, log], env: process.env }).unref();
  for (let i = 0; i < 50; i++) { await sleep(100); if (await healthy()) return true; }
  console.error(`서버를 띄우지 못했습니다. ${path.join(HOME, 'server.log')} 를 보세요`);
  process.exit(1);
}
const flag = (argv, name, d) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : d; };
const gitRoot = (dir) => { try { return execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 }).trim(); } catch { return ''; } };
const gitName = (dir) => path.basename(gitRoot(dir));

async function main() {
  const [cmd, ...argv] = process.argv.slice(2);
  if (cmd === 'serve') return serve();
  if (cmd === 'ensure') { await ensure(); console.log(`URL ${BASE}/`); if (publicBase()) console.log(`PUBLIC ${publicBase()}/`); return; }
  if (cmd === 'publish') {
    const file = argv.find((a, i) => !a.startsWith('--') && !argv[i - 1]?.startsWith('--'));
    if (!file) throw new Error('사용: publish <렌더한.html | 폴더> [--id <id>] [--project <이름>] [--replaces <옛 id>]');
    const isDir = fs.statSync(file).isDirectory();
    // 작업 폴더가 /tmp 같은 저장소 밖이면 폴더 이름(page, flow, done)이 프로젝트가 돼 목록 묶음이 흩어진다. 지금 폴더의 저장소를 먼저 본다
    let project = flag(argv, '--project');
    if (!project) project = [path.dirname(path.resolve(file)), process.cwd()].map(gitName).find(Boolean);
    if (!project) { project = path.basename(path.dirname(path.resolve(file))); console.log(`WARN 프로젝트를 폴더 이름 「${project}」로 정했습니다. 목록에서 묶이게 --project <저장소 이름> 을 줍니다`); }
    const replaces = flag(argv, '--replaces');
    if (replaces && !ID.test(replaces)) throw new Error(`--replaces 는 올린 페이지의 id 여야 합니다: ${replaces}`);
    const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    // image.html, report.html 처럼 흔한 파일 이름은 같은 프로젝트의 다른 보고를 덮어쓴다. 그때는 작업 폴더 이름(<날짜>-<주제>)의 주제를 붙인다
    const stem = path.basename(path.resolve(file)).replace(/(\.src)?\.html?$/i, '');
    const topic = /^(image|report|page|index|draft|out|result)$/i.test(stem) ? `${slug(path.basename(path.dirname(path.resolve(file))).replace(/^\d{6,8}-?/, ''))}-${slug(stem)}` : slug(stem);
    const id = flag(argv, '--id') || [slug(project), topic].filter(Boolean).join('-').replace(/-+/g, '-').slice(0, 80);
    if (!ID.test(id)) throw new Error(`id 는 소문자 영문, 숫자, - 만 됩니다: ${id}`);
    await ensure();
    const q = new URLSearchParams({ project, host: os.hostname(), cwd: process.cwd(), ...(replaces ? { replaces } : {}) });
    const index = isDir ? path.join(file, 'index.html') : file;
    await api(`/api/pages/${id}?${q}`, { method: 'PUT', headers: { 'content-type': 'text/html; charset=utf-8' }, body: fs.readFileSync(index) });
    const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    const put = async (root, skip, prefix = []) => {
      const files = walk(root).filter((f) => !skip || path.resolve(f) !== path.resolve(skip));
      for (const f of files) {
        const rel = [...prefix, ...path.relative(root, f).split(path.sep)].map(encodeURIComponent).join('/');
        await api(`/api/pages/${id}/files/${rel}`, { method: 'PUT', headers: { 'content-type': 'application/octet-stream' }, body: fs.readFileSync(f) });
      }
      return files.length;
    };
    let uploaded = isDir ? await put(file, index) : 0;
    // 문서에 끼운 캔버스(<ve-canvas>)는 페이지 옆 폴더를 iframe 으로 연다. 그 폴더를 같은 상대 경로로 올린다
    const embeds = [...new Set([...fs.readFileSync(index, 'utf8').matchAll(/data-ve-canvas-src="([^"]+)"/g)].map((m) => m[1]))];
    for (const src of embeds) {
      const parts = path.normalize(src).split(/[\\/]/).filter(Boolean);
      if (path.isAbsolute(src) || parts.includes('..')) throw new Error(`캔버스 경로는 페이지 옆이어야 합니다: ${src}`);
      const root = path.resolve(path.dirname(path.resolve(index)), src);
      if (!fs.existsSync(path.join(root, 'index.html'))) throw new Error(`끼운 캔버스가 없습니다: ${root}/index.html. canvas.mjs build 를 먼저 돌립니다`);
      uploaded += await put(root, null, parts);
      console.log(`CANVAS ${src}`);
    }
    // render --pdf 가 단 링크(data-show-pdf)가 가리키는 PDF 를 페이지 옆에서 찾아 함께 올린다
    const pdfHref = fs.readFileSync(index, 'utf8').match(/<a [^>]*data-show-pdf[^>]*href="([^"]+)"/)?.[1]
      ?? fs.readFileSync(index, 'utf8').match(/<a [^>]*href="([^"]+)"[^>]*data-show-pdf/)?.[1];
    if (pdfHref) {
      if (pdfHref.includes('/') || pdfHref.includes('..')) throw new Error(`PDF 는 페이지 옆 파일이어야 합니다: ${pdfHref}`);
      const pdfFile = path.join(path.dirname(path.resolve(index)), pdfHref);
      if (!fs.existsSync(pdfFile)) throw new Error(`페이지가 가리키는 PDF 가 없습니다: ${pdfFile}. render.mjs --pdf 로 다시 렌더합니다`);
      await api(`/api/pages/${id}/files/${encodeURIComponent(pdfHref)}`, { method: 'PUT', headers: { 'content-type': 'application/pdf' }, body: fs.readFileSync(pdfFile) });
      console.log(`PDF ${pdfHref}`);
    }
    // render --png 가 옆에 쓴 같은 이름의 PNG 도 올린다. 로컬 경로가 안 열리는 자리(다른 기기, 원격 세션)에서는 이 주소로 그림을 본다
    const png = path.resolve(index).replace(/\.html?$/i, '.png');
    if (!isDir && fs.existsSync(png)) {
      await api(`/api/pages/${id}/files/${encodeURIComponent(path.basename(png))}`, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: fs.readFileSync(png) });
      console.log(`PNG ${BASE}/p/${id}/${encodeURIComponent(path.basename(png))}`);
      if (publicBase()) console.log(`PNG_PUBLIC ${publicBase()}/p/${id}/${encodeURIComponent(path.basename(png))}`);
      console.log(`LOCAL ${png}`);
    }
    if (uploaded) console.log(`FILES ${uploaded}`);
    console.log(`ID ${id}`); console.log(`URL ${BASE}/p/${id}/`); if (publicBase()) console.log(`PUBLIC ${publicBase()}/p/${id}/`);
    return;
  }
  if (cmd === 'list') { await ensure(); const { pages: ps } = await api('/api/pages'); console.log(ps.length ? ps.map((p) => `${p.id}  ${p.title}  [${p.project}]`).join('\n') : '페이지 없음'); return; }
  if (cmd === 'note') return hookNote();
  if (cmd === 'service') return service(argv[0], argv.includes('--print'));
  if (cmd === 'map') return map(argv[0], argv[1], argv[2]);
  if (cmd === 'work') return work(argv.filter((a) => !a.startsWith('--')).join('-'));
  if (cmd === 'setup') return setup(argv.includes('--service'));
  if (cmd === 'surface') { const s = await surface(), cols = /^(orca-cli|terminal)$/.test(s.kind) ? terminalColumns() : null; console.log(`SURFACE ${s.kind}${cols ? `\nCOLUMNS ${cols}` : ''}\n${s.why}${s.scratch ? `\nSCRATCH ${s.scratch}` : ''}`); return; }
  if (cmd === 'nudge' && argv.includes('--hook')) return hookNudge();
  if (cmd === 'nudge' && argv[0] === 'check') { const t = fs.readFileSync(argv[1] || 0, 'utf8'); const s = await surface(); console.log(JSON.stringify({ surface: s.kind, ...nudgeVerdict(t) }, null, 2)); return; }
  if (cmd === 'nudge') return nudgeInstall(argv[0], argv);
  if (cmd === 'archive') { const id = argv[0]; console.log((await api(`/api/pages/${id}/archive`, { method: 'POST' })).archived); return; }
  if (cmd === 'config') {
    const [key, value] = argv;
    if (key === 'public' && value) {
      if (value !== '-' && !/^https?:\/\/[^\s]+$/.test(value)) throw new Error('주소는 http:// 나 https:// 로 시작한다');
      const c = config(); if (value === '-') delete c.public; else c.public = value.replace(/\/$/, '');
      fs.mkdirSync(HOME, { recursive: true }); writeJson(path.join(HOME, 'config.json'), c);
    }
    console.log(JSON.stringify({ home: HOME, local: `${BASE}/`, public: publicBase() || null }, null, 2)); return;
  }
  console.error('명령: setup, work, ensure, publish, list, note, map, service, surface, nudge, archive, config, serve (헤더 주석 참고)');
  process.exit(1); // 2 로 끝나면 옛 명령을 부르는 훅이 발화를 막는다
}

/* ---------- 세션이 어떤 화면으로 보이는가 ---------- */

// 같은 claude 세션이라도 Orca 의 채팅 보기면 답 안의 마크다운 이미지가 그림으로 뜨고, 터미널이면 경로 글자로 남는다.
// 사용자는 그림이 필요하면 채팅 보기로 바꿔 보므로, 출구는 보기로 가르지 않는다. 가르는 것은 Orca 가 직접 돌리는 채팅 하나다.
// orca-native-chat  Orca 가 직접 돌리는 채팅 세션. ORCA_CHAT_SCRATCH_DIR 에 HTML 을 두고 ::orca-visual 줄로 답 안에 띄운다(Orca 의 orca-chat-visuals 스킬)
// orca-chat, orca-cli, terminal  그림은 PNG 를 ![제목](절대 경로) 로 답에 붙인다(채팅 보기면 바로. 터미널 보기면 inline-images mod 가 있을 때 그 자리에,
//                               없으면 채팅 보기로 바꿀 때 뜬다)
// Orca 는 보기 방식을 claude 에 넘기지 않는다. 그 기기의 Orca 상태 DB(profile-state.db)에서 이 탭의 viewMode 와 판 배치의 chatLeafId 를 읽는다.
// Orca 내부 형식이라 버전이 바뀌면 못 읽을 수 있고, 그때는 orca-cli 로 떨어진다(링크는 어디서나 열린다)
async function surface(env = process.env) {
  if (env.ORCA_CHAT_SCRATCH_DIR) return { kind: 'orca-native-chat', why: 'ORCA_CHAT_SCRATCH_DIR 가 있다', scratch: env.ORCA_CHAT_SCRATCH_DIR };
  if (env.TERM_PROGRAM !== 'Orca' || !env.ORCA_TAB_ID || !env.ORCA_USER_DATA_PATH) return { kind: 'terminal', why: 'Orca 밖이다' };
  const tab = env.ORCA_TAB_ID, leaf = (env.ORCA_AGENT_PANE || '').split(':')[1] || '';
  try {
    process.removeAllListeners('warning'); // node:sqlite 의 실험 경고가 훅 출력에 섞이지 않게
    const { DatabaseSync } = await import('node:sqlite');
    const root = path.join(env.ORCA_USER_DATA_PATH, 'profiles');
    for (const p of fs.readdirSync(root)) {
      const f = path.join(root, p, 'profile-state.db');
      if (!fs.existsSync(f)) continue;
      const db = new DatabaseSync(f, { readOnly: true });
      let row;
      try { row = db.prepare("select payload from profile_state_documents where domain = 'workspaceSession'").get(); } finally { db.close(); }
      if (!row) continue;
      let view = null, chatLeaf = null;
      const walk = (o) => {
        if (!o || typeof o !== 'object') return;
        if (Array.isArray(o)) { for (const x of o) walk(x); return; }
        if (o.id === tab && 'ptyId' in o) view = o.viewMode ?? 'terminal';
        if ('chatLeafId' in o && leaf && JSON.stringify(o.root ?? '').includes(`"leafId":${JSON.stringify(leaf)}`)) chatLeaf = o.chatLeafId;
        for (const v of Object.values(o)) walk(v);
      };
      walk(JSON.parse(row.payload));
      if (view === null) continue;
      // 판을 나눈 탭은 채팅 보기가 판 하나(chatLeafId)에만 걸린다
      const chat = view === 'chat' && (!leaf || chatLeaf === null || chatLeaf === leaf);
      return { kind: chat ? 'orca-chat' : 'orca-cli', why: `Orca 탭 ${tab.slice(0, 8)} 의 보기: ${view}${chatLeaf && chatLeaf !== leaf ? ' (채팅은 다른 판)' : ''}` };
    }
    return { kind: 'orca-cli', why: 'Orca 상태 DB 에서 이 탭을 못 찾았다' };
  } catch (e) {
    return { kind: 'orca-cli', why: `Orca 상태 DB 를 못 읽었다: ${e.message}` };
  }
}

// 이 세션이 붙은 터미널의 칸 수. 도구로 돌면 stdout 이 터미널이 아니라서, 조상 프로세스가 붙은 tty 를 찾아 stty 로 읽는다.
// 터미널이 없거나(백그라운드, 원격 게이트웨이) ps, stty 가 없으면 null
function terminalColumns(pid = process.ppid) {
  if (process.platform !== 'darwin' && process.platform !== 'linux') return null;
  const run = (cmd, args) => (spawnSync(cmd, args, { encoding: 'utf8', timeout: 2000 }).stdout || '').trim();
  for (let depth = 0; depth < 12 && pid > 1; depth++) {
    const [ppid, tty] = run('ps', ['-o', 'ppid=,tty=', '-p', String(pid)]).split(/\s+/);
    if (tty && !tty.startsWith('?')) {
      const size = run('stty', [process.platform === 'darwin' ? '-f' : '-F', `/dev/${tty}`, 'size']);
      return Number(size.split(/\s+/)[1]) || null;
    }
    pid = Number(ppid);
  }
  return null;
}

const SURFACE_NOTE = {
  image: 'show: 그림이 받을 답(숫자 셋 이상, 단계 넷 이상, 구조, 전후, 큰 작업의 완료 보고)은 show 의 이미지 페이지를 `show.mjs work <주제>` 폴더에서 PNG 로 찍고 publish 해, `![제목](<PNG 절대 경로>)` 한 줄과 그 아래 웹 주소(PNG_PUBLIC) 한 줄로 건넵니다. 로컬 경로가 안 열리는 자리에서는 웹 주소로 봅니다. 글은 결론과 할 일 1~3줄로 둡니다. 터미널 보기여도 같습니다. inline-images mod 가 있으면 터미널에 그려지고 없으면 채팅 보기에서 봅니다. `show.mjs surface` 의 COLUMNS 가 80 미만이고 터미널에서 읽는 사용자면 `--width 800` 으로 찍습니다. 한 장(세로 1,050px, 결정 셋)을 넘으면 주장 하나씩 여러 장으로 나눕니다. 결정은 번호와 추천으로 그림에 넣고 대화로 답을 받습니다.',
  'orca-native-chat': 'show: 이 세션은 Orca 가 직접 돌리는 채팅입니다. 그림은 Orca 의 orca-chat-visuals 스킬대로 ORCA_CHAT_SCRATCH_DIR 에 HTML 을 두고 ::orca-visual 줄로 답 안에 띄웁니다. 결정은 번호와 추천으로 그림에 넣고 대화로 답을 받습니다.',
};
const noteKey = (kind) => (kind === 'orca-native-chat' ? kind : 'image');

/* ---------- 답을 끝내기 전에 그림으로 돌려보내기 (Stop 훅, 고른 기기만) ---------- */

// SKILL 의 「셀 수 있는 조건」을 답이 끝나는 자리에서 센다. 판단으로 미루면 글이 이긴다(글은 도구 호출이 없고 그림은 너덧 번이다).
// 막는 것은 강한 신호뿐이다. 같은 단위의 값 셋(같은 잣대로 잰 비교), 숫자에서 숫자로 가는 화살표 둘(전후 값), 사용자에게 묻지 않고 끝나는
// 20줄 넘는 완료 보고(브랜치, 커밋, CI 표지 둘 이상), 아스키 그림. 넓은 표는 채팅 보기에서 그대로 그려져 약한 신호다. 개수(개, 장, 줄), 번호 목록, 길이만으로 막으면 넷 중 셋이
// 「그림으로 바꾸지 않습니다」 한 단락으로 끝나 그 단락이 사용자 화면에 남았다(2026-11-20 점검, 64번 중 50번). 약한 신호는 막지 않고
// 다음 발화에 한 줄로 싣는다(note --hook). 백그라운드 알림이나 다른 세션의 메시지로 시작한 턴은 사용자가 읽는 답이 아니라 건너뛴다.
// 한 번 돌려보내면 Claude Code 가 stop_hook_active 를 붙여 다시 부르고, 그때는 그냥 끝낸다
const NUDGE_UNIT = "%|퍼센트|ms|초|분|시간|일|주|개월|달|년|건|개|명|원|만원|억|배|x|MB|GB|KB|kB|TB|줄|번|회|점|px|자|장|쪽|곳|대|종|단계|칸|열|행|min|s|m|h";
// 같은 잣대로 잰 값만 「비교」로 센다. 개수 단위(개, 장, 줄, 번)는 목록과 집계에서 늘 나와 신호가 아니다
const NUDGE_MEASURE = "ms|초|s|분|min|시간|h|%|퍼센트|MB|GB|KB|kB|TB|Mbps|원|만원|억|배|px|fps|kg|g";
const NUDGE_REPORT = [/actions\/runs\/\d+|\/pull\/\d+/, /브랜치|branch/i, /커밋|commit/i, /\bCI\b/, /main\s?에|머지|merge/i, /(?<![\w/])[0-9a-f]{7,12}(?![\w/])/];
const NUDGE_NUM = new RegExp(`(?<![\\w.:/#-])[-+]?\\d[\\d,]*(?:\\.\\d+)?\\s?(?:${NUDGE_UNIT})(?![A-Za-z])`, 'g');
const NUDGE_MEAS = new RegExp(`(?<![\\w.:/#-])\\d[\\d,]*(?:\\.\\d+)?\\s?(${NUDGE_MEASURE})(?![A-Za-z가-힣])`, 'g');
const NUDGE_SHIFT = /\d[\d,.]*\s?[A-Za-z%가-힣]{0,4}\s?(?:->|→|에서)\s?\d/g;
const NUDGE_ASK = /(주세요|할까요|될까요|정해|골라|알려 주|말씀해)[^\n]{0,20}[.?]?\s*$/;
const NUDGE_SKIP_TURN = /^\s*(<task-notification|\[SYSTEM NOTIFICATION|\[Cross-session|Another Claude session sent a message|<teammate-message)/;

function nudgeVerdict(text) {
  const block = [], hint = [];
  // 이미 그림이나 링크를 건넸으면 세지 않는다
  if (/!\[[^\]]*\]\([^)]+\.(?:png|jpe?g|webp|gif|svg)\)|::orca-visual\{|\/p\/[a-z0-9-]+\//i.test(text)) return { nudge: false, hint: false, why: ['그림이나 show 링크가 이미 있다'] };
  const lines = text.split('\n');
  let inCode = false; const prose = [];
  for (const l of lines) { if (/^\s*(```|~~~)/.test(l)) { inCode = !inCode; continue; } if (!inCode) prose.push(l); }
  const box = lines.filter((l) => /[─-╿]{2,}|[│┃├└┌┐┘]/.test(l)).length;
  const arrowRows = lines.filter((l) => (l.match(/->|=>|→/g) ?? []).length >= 2).length;
  const wide = prose.filter((l) => /^\s*\|.*\|\s*$/.test(l) && l.split('|').length - 2 > 4).length;
  if (box >= 3) block.push(`상자 문자로 그린 줄 ${box}개`);
  if (arrowRows >= 3) block.push(`화살표가 둘 넘게 이어지는 줄 ${arrowRows}개`);
  const body = prose.filter((l) => l.trim() && !/^\s*\|/.test(l)), joined = body.join('\n');
  const units = {};
  for (const m of joined.matchAll(NUDGE_MEAS)) units[m[1]] = (units[m[1]] || 0) + 1;
  const [unit, same] = Object.entries(units).sort((a, b) => b[1] - a[1])[0] ?? ['', 0];
  if (same >= 3) block.push(`같은 단위(${unit}) 값 ${same}개`);
  const shifts = (joined.match(NUDGE_SHIFT) ?? []).length;
  if (shifts >= 2) block.push(`숫자에서 숫자로 바뀐 값 ${shifts}개`);
  // 완료 보고는 화면과 상관없이 센다. 사용자에게 할 일을 묻고 끝나는 답은 그 질문이 주인공이라 막지 않는다
  const marks = NUDGE_REPORT.filter((re) => re.test(text)).length;
  if (body.length > 20 && marks >= 2 && !NUDGE_ASK.test(text.trim().slice(-160))) block.push(`그림 없는 완료 보고 ${body.length}줄`);
  if (!block.length) {
    const nums = (joined.match(NUDGE_NUM) ?? []).length, steps = body.filter((l) => /^\s*\d+[.)]\s/.test(l)).length;
    if (body.length > 15) hint.push(`글 ${body.length}줄`);
    if (nums >= 3 && body.length >= 6) hint.push(`단위 붙은 숫자 ${nums}개`);
    if (steps >= 4) hint.push(`번호 단계 ${steps}개`);
    if (wide >= 2) hint.push('열이 넷 넘는 표');
  }
  return { nudge: block.length > 0, hint: hint.length > 0, why: block.length ? block : hint };
}

// 이 턴을 연 사용자 쪽 메시지. 끝에서부터 도구 결과가 아닌 user 줄을 찾는다
function turnStart(transcript) {
  const rows = fs.readFileSync(transcript, 'utf8').trimEnd().split('\n');
  for (let i = rows.length - 1; i >= 0 && i > rows.length - 2000; i--) {
    let d; try { d = JSON.parse(rows[i]); } catch { continue; }
    if (d.type !== 'user' || d.isMeta || !d.message) continue;
    const c = d.message.content;
    if (typeof c === 'string') return c;
    if (Array.isArray(c) && !c.some((x) => x.type === 'tool_result')) return c.filter((x) => x.type === 'text').map((x) => x.text).join('\n');
  }
  return '';
}

// 마지막 답의 글. 끝에서부터 assistant 의 text 를 모으다 사용자 발화나 도구 결과를 만나면 멈춘다(그 앞은 작업 중 중계다)
function lastReply(transcript) {
  const rows = fs.readFileSync(transcript, 'utf8').trimEnd().split('\n');
  const parts = [];
  for (let i = rows.length - 1; i >= 0 && i > rows.length - 400; i--) {
    let d; try { d = JSON.parse(rows[i]); } catch { continue; }
    const m = d.message;
    if (d.type === 'user' && m) break;
    if (d.type !== 'assistant' || !Array.isArray(m?.content)) continue;
    if (m.content.some((c) => c.type === 'tool_use')) break;
    for (const c of [...m.content].reverse()) if (c.type === 'text') parts.unshift(c.text);
  }
  return parts.join('\n');
}

const HINT_FILE = () => path.join(HOME, 'nudge-hints.json');

async function hookNudge() {
  try {
    if (process.env.SHOW_NUDGE === 'off') return;
    let input = {};
    try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { return; }
    if (input.stop_hook_active) return; // 한 번만 돌려보낸다
    if (input.transcript_path && NUDGE_SKIP_TURN.test(turnStart(input.transcript_path))) return;
    const text = typeof input.last_assistant_message === 'string' && input.last_assistant_message ? input.last_assistant_message : input.transcript_path ? lastReply(input.transcript_path) : '';
    if (text.split('\n').filter((l) => l.trim()).length < 4) return;
    const v = nudgeVerdict(text);
    if (v.hint && input.session_id) {
      // 막지 않고 적어 두었다가 다음 발화에 한 줄로 싣는다
      const f = HINT_FILE(), all = readJson(f, {});
      for (const k of Object.keys(all)) if (Date.now() - (all[k].at || 0) > 864e5) delete all[k];
      all[input.session_id] = { at: Date.now(), why: v.why };
      try { writeJson(f, all); } catch { /* 못 적으면 알림만 빠진다 */ }
      return;
    }
    if (!v.nudge) return;
    const s = await surface();
    const how = s.kind === 'orca-native-chat'
      ? '이 세션은 Orca 채팅입니다. Orca 의 orca-chat-visuals 스킬대로 HTML 그림을 답 안에 띄우고 글을 줄여 답을 다시 내세요.'
      : 'show 로 그림을 지어 답을 다시 내세요. 이미지 페이지를 PNG 로 찍어 직접 열어 본 뒤 `![제목](<PNG 절대 경로>)` 로 붙입니다. 한 장에 안 들어가면 주장 하나씩 여러 장으로 나눕니다. 글은 결론과 할 일 1~3줄로 줄입니다.';
    const report = v.why.some((w) => w.startsWith('그림 없는 완료 보고')) ? ' 화면이 그대로인 작업이어도 바뀐 동작(호출 순서, 잠금, 재시도, 데이터 흐름)은 같은 상황의 전후 순서도나 구조도로 그립니다(show SKILL Step 0 의 5번).' : '';
    const reason = `show 넛지: 방금 답에 그림이 받을 정보가 있습니다(${v.why.join(', ')}). ${how}${report} 그림으로 바꾸지 않을 거면 그 이유를 답에 덧붙이지 말고 그대로 끝내세요.`;
    process.stdout.write(JSON.stringify({ decision: 'block', reason }));
  } catch { /* 훅은 답을 막아서 깨지면 안 된다 */ }
}

// 고른 기기만 켠다. 플러그인의 hooks.json 에 넣으면 설치한 모든 곳에서 켜지므로 settings 에 직접 쓴다
function nudgeInstall(action, argv) {
  const files = [];
  for (let i = 0; i < argv.length; i++) if (argv[i] === '--settings' && argv[i + 1]) files.push(argv[++i]);
  if (!files.length) files.push(path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'settings.json'));
  // 스킬 폴더 링크로 불렀으면 그 경로(갱신해도 그대로다)를 쓰고, 홈 아래면 $HOME 으로 적어 여러 프로필이 같은 줄을 쓴다
  const self = path.resolve(process.argv[1]), home = os.homedir();
  const shown = self.startsWith(home + path.sep) ? `$HOME${self.slice(home.length)}` : self;
  const command = `node "${shown}" nudge --hook`;
  const isMine = (h) => typeof h?.command === 'string' && /show\.mjs"? nudge --hook/.test(h.command);
  for (const given of files) {
    let f = given; try { f = fs.realpathSync(given); } catch { /* 없으면 아래에서 「없음」 */ } // 링크면 링크를 살린 채 원본에 쓴다
    const cfg = readJson(f, null);
    if (!cfg) { console.log(`없음 ${f}`); continue; }
    const stop = cfg.hooks?.Stop ?? [];
    const has = stop.some((g) => (g.hooks ?? []).some(isMine));
    if (action === 'status' || !action) { console.log(`${has ? '켜짐' : '꺼짐'} ${f}`); continue; }
    if (action === 'install' && has) { console.log(`이미 켜짐 ${f}`); continue; }
    if (action === 'uninstall' && !has) { console.log(`이미 꺼짐 ${f}`); continue; }
    fs.copyFileSync(f, `${f}.bak-show-nudge-${Date.now()}`);
    cfg.hooks ??= {};
    if (action === 'install') cfg.hooks.Stop = [...stop, { hooks: [{ type: 'command', command, timeout: 10 }] }];
    else if (action === 'uninstall') {
      cfg.hooks.Stop = stop.map((g) => ({ ...g, hooks: (g.hooks ?? []).filter((h) => !isMine(h)) })).filter((g) => g.hooks.length);
      if (!cfg.hooks.Stop.length) delete cfg.hooks.Stop;
    } else { console.error('nudge install | uninstall | status [--settings <파일>]...'); process.exit(2); }
    writeJson(f, cfg);
    console.log(`${action === 'install' ? '켬' : '끔'} ${f}`);
  }
}

/* ---------- 그림 건네는 법을 발화에 싣기 (UserPromptSubmit 훅) ---------- */

async function hookNote() {
  try {
    let input = {};
    try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { /* 입력이 없으면 세션을 못 가른다 */ }
    const sid = input.session_id || 'none', now = Date.now();
    const seenFile = path.join(HOME, 'hook-seen.json'), seen = readJson(seenFile, {});
    // 그림 건네는 법은 세션 첫 발화에 한 번, Orca 직접 채팅으로 들고 날 때 한 번 싣는다. 보기(채팅, 터미널)가 바뀌는 것으로는 싣지 않는다
    const prevKey = seen[sid]?.surface ? noteKey(seen[sid].surface) : null, s = await surface(), key = noteKey(s.kind);
    const note = key !== prevKey ? SURFACE_NOTE[key] : null;
    // 넛지가 막지 않고 적어 둔 약한 신호. 한 번 싣고 지운다
    let hint = null;
    { const f = HINT_FILE(), all = readJson(f, {});
      if (all[sid]) { hint = `show: 지난 답은 그림이 받을 만했습니다(${all[sid].why.join(', ')}). 이번 답이 같은 모양이면 그림으로 건넵니다.`; delete all[sid]; try { writeJson(f, all); } catch { /* 다음에 다시 실린다 */ } } }
    if (!note && !hint && seen[sid]?.surface === s.kind) return;
    // 7일 넘은 세션 기록은 지운다
    for (const k of Object.keys(seen)) if (now - (seen[k].at || 0) > 7 * 864e5) delete seen[k];
    seen[sid] = { at: now, surface: s.kind };
    try { writeJson(seenFile, seen); } catch { /* 못 써도 싣기는 한다 */ }
    if (!note && !hint) return;
    const text = [note, hint].filter(Boolean).join('\n\n');
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: 'UserPromptSubmit', additionalContext: text } }));
  } catch { /* 훅은 발화를 막지 않는다 */ }
}

/* ---------- 이 기기 갖추기와 작업 폴더 ---------- */

// 작업 폴더가 여기저기(홈, /tmp, 저장소 안) 흩어지면 렌더가 playwright 를 못 찾고, 어떤 페이지의 원본이 어디 있는지 모른다.
// 그래서 원본과 재료는 <SHOW_HOME>/work 에, 올린 페이지는 <SHOW_HOME>/pages 에, 지도는 <SHOW_HOME>/maps 에 둔다
const today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, '');
function work(topic) {
  // 주제는 페이지 id 에도 들어가고 id 는 영문, 숫자, - 만 되므로 폴더 이름도 같은 글자로 짓는다
  const t = (topic || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  if (!t || /[^\x00-\x7f]/.test(topic)) throw new Error('사용: work <영문 주제>  예: work clozer-deadlock (페이지 id 에도 쓰여 영문, 숫자, - 만 받는다)');
  const dir = path.join(HOME, 'work', `${today()}-${t}`);
  fs.mkdirSync(dir, { recursive: true });
  console.log(dir);
}
async function setup(withService) {
  for (const d of ['work', 'maps', 'pages']) fs.mkdirSync(path.join(HOME, d), { recursive: true });
  console.log(`HOME ${HOME}`);
  let pw = '';
  try { pw = createRequire(path.join(HOME, 'x.js')).resolve('playwright'); } catch { /* 아래에서 깐다 */ }
  if (!pw) {
    if (!fs.existsSync(path.join(HOME, 'package.json'))) writeJson(path.join(HOME, 'package.json'), { name: 'show-home', private: true });
    console.log('playwright 를 공용 공간에 깝니다(브라우저는 받지 않고 설치된 Chrome 을 쓴다)');
    execFileSync('npm', ['i', '--no-audit', '--no-fund', '--prefix', HOME, 'playwright'], { stdio: 'inherit', env: { ...process.env, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD: '1' }, timeout: 300000 });
    pw = createRequire(path.join(HOME, 'x.js')).resolve('playwright');
  }
  console.log(`PLAYWRIGHT ${path.dirname(pw)}`);
  if (withService) await service('install', false);
  else { await ensure(); console.log(`URL ${BASE}/`); }
  console.log(publicBase() ? `PUBLIC ${publicBase()}/` : 'PUBLIC 없음. 다른 기기에서 열려면 이 서버를 바깥에 내보낸 주소를 config public <주소> 로 적는다(예: tailscale serve 로 4580 을 내보낸 주소)');
  if (!withService) console.log('기기를 다시 켜도 링크가 열리게 하려면: setup --service');
}

/* ---------- 프로젝트 지도 ---------- */

// 보고마다 구조도를 새로 그리면 같은 시스템이 매번 다르게 보인다. 지도는 프로젝트마다 하나 두고, 구조가 바뀔 때만 고친다
async function map(action, project, file) {
  const dir = path.join(HOME, 'maps');
  if (action === 'list') {
    const names = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.src.html')) : [];
    console.log(names.length ? names.map((f) => `${f.replace(/\.src\.html$/, '')}  ${new Date(fs.statSync(path.join(dir, f)).mtimeMs).toISOString().slice(0, 10)}`).join('\n') : '지도 없음');
    return;
  }
  if (!/^[\w.-]+$/.test(project || '')) throw new Error('프로젝트 이름은 글자, 숫자, . - _ 만 씁니다: map save <프로젝트> <지도.src.html>');
  const dest = path.join(dir, `${project}.src.html`);
  if (action === 'path') { console.log(dest); return; }
  if (action !== 'save' || !file) throw new Error('map save <프로젝트> <지도.src.html> | map list | map path <프로젝트>');
  const src = fs.readFileSync(file, 'utf8');
  const fig = src.match(/<figure\b[^>]*\bdata-map\b[\s\S]*?<\/figure>/);
  if (!fig) throw new Error(`${file} 에 <figure data-map> 이 없습니다. 지도는 그 figure 하나에 둡니다`);
  const nodes = [...fig[0].matchAll(/data-node="([^"]+)"/g)].map((m) => m[1]);
  if (!nodes.length) throw new Error('지도의 상자에 data-node="id" 가 하나도 없습니다. 보고서가 mark 로 부를 이름입니다');
  const dup = nodes.filter((n, i) => nodes.indexOf(n) !== i);
  if (dup.length) throw new Error(`data-node 가 겹칩니다: ${[...new Set(dup)].join(', ')}`);
  fs.mkdirSync(dir, { recursive: true });
  const had = fs.existsSync(dest);
  fs.writeFileSync(dest, src);
  console.log(`${had ? '고침' : '새로'} ${dest}\n상자 ${nodes.length}개: ${nodes.join(', ')}`);
}

/* ---------- 서버를 기기 서비스로 ---------- */

// publish 가 떼어 띄운 서버는 재부팅하면 사라지고, 다음 publish 전까지 모든 링크가 열리지 않는다. 원하는 기기만 서비스로 둔다
async function service(action, printOnly) {
  const script = fileURLToPath(import.meta.url), label = 'dev.agent-kit.show';
  const env = { SHOW_HOME: HOME, SHOW_PORT: String(PORT), ...(process.env.SHOW_PUBLIC_URL ? { SHOW_PUBLIC_URL: process.env.SHOW_PUBLIC_URL } : {}) };
  const log = path.join(HOME, 'server.log');
  const sh = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch (e) { return `${e.stdout || ''}${e.stderr || ''}`.trim() || e.message; } };
  // 떼어 띄운 서버가 포트를 잡고 있으면 서비스가 뜨지 못하고 다시 띄우기를 되풀이한다. show 서버인 것을 확인한 PID 만 끈다
  const freePort = async () => {
    if (!(await healthy())) return;
    const pids = sh('lsof', ['-nP', `-iTCP:${PORT}`, '-sTCP:LISTEN', '-t']).split('\n').filter((x) => /^\d+$/.test(x));
    for (const pid of pids) { try { process.kill(+pid); console.log(`떼어 띄운 서버 PID ${pid} 를 껐습니다`); } catch { /* 이미 없다 */ } }
    for (let i = 0; i < 30 && (await healthy()); i++) await sleep(100);
  };
  if (process.platform === 'darwin') {
    const plist = path.join(os.homedir(), 'Library', 'LaunchAgents', `${label}.plist`), dom = `gui/${process.getuid()}`;
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>
  <key>Label</key><string>${label}</string>
  <key>ProgramArguments</key><array><string>${esc(process.execPath)}</string><string>${esc(script)}</string><string>serve</string></array>
  <key>EnvironmentVariables</key><dict>${Object.entries(env).map(([k, v]) => `<key>${k}</key><string>${esc(v)}</string>`).join('')}</dict>
  <key>RunAtLoad</key><true/><key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>${esc(log)}</string><key>StandardErrorPath</key><string>${esc(log)}</string>
</dict></plist>\n`;
    if (action === 'install') {
      if (printOnly) { console.log(`${plist}\n${xml}`); return; }
      fs.mkdirSync(path.dirname(plist), { recursive: true }); fs.mkdirSync(HOME, { recursive: true });
      sh('launchctl', ['bootout', `${dom}/${label}`]);
      fs.writeFileSync(plist, xml);
      await freePort();
      console.log(sh('launchctl', ['bootstrap', dom, plist]) || `launchd ${label} 를 걸었습니다`);
    } else if (action === 'uninstall') {
      console.log(sh('launchctl', ['bootout', `${dom}/${label}`]) || `launchd ${label} 를 내렸습니다`);
      if (fs.existsSync(plist)) fs.unlinkSync(plist);
      return;
    } else if (action !== 'status') throw new Error('사용: service install|uninstall|status [--print]');
    const st = sh('launchctl', ['print', `${dom}/${label}`]);
    console.log(/could not find/i.test(st) ? `서비스 없음(${label})` : `서비스 ${label}: ${st.match(/state = (\S+)/)?.[1] || '?'}, pid ${st.match(/pid = (\d+)/)?.[1] || '-'}`);
  } else if (process.platform === 'linux') {
    const unit = path.join(os.homedir(), '.config', 'systemd', 'user', 'show.service');
    const text = `[Unit]\nDescription=show 공용 공간 서버\nAfter=network.target\n\n[Service]\nExecStart=${process.execPath} ${script} serve\n${Object.entries(env).map(([k, v]) => `Environment=${k}=${v}`).join('\n')}\nRestart=always\nRestartSec=3\n\n[Install]\nWantedBy=default.target\n`;
    if (action === 'install') {
      if (printOnly) { console.log(`${unit}\n${text}`); return; }
      fs.mkdirSync(path.dirname(unit), { recursive: true }); fs.writeFileSync(unit, text);
      await freePort();
      console.log(sh('systemctl', ['--user', 'daemon-reload']));
      console.log(sh('systemctl', ['--user', 'enable', '--now', 'show.service']) || 'systemd --user show.service 를 걸었습니다');
      console.log('로그인하지 않은 동안에도 돌게 하려면 한 번: loginctl enable-linger $USER');
    } else if (action === 'uninstall') {
      console.log(sh('systemctl', ['--user', 'disable', '--now', 'show.service']));
      if (fs.existsSync(unit)) fs.unlinkSync(unit);
      return;
    } else if (action !== 'status') throw new Error('사용: service install|uninstall|status [--print]');
    console.log(`서비스 show.service: ${sh('systemctl', ['--user', 'is-active', 'show.service'])}`);
  } else throw new Error(`이 기기(${process.platform})의 서비스 등록은 지원하지 않습니다. 환경의 방식으로 'node ${script} serve' 를 상주시킵니다`);
  for (let i = 0; i < 30 && !(await healthy()); i++) await sleep(100);
  console.log(`서버 ${(await healthy()) ? '응답함' : '응답 없음'} ${BASE}/`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
