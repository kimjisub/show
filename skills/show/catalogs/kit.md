# kit 부품

**로드 시점 - Step 3 에서 페이지 원본(`*.src.html`)을 쓸 때 찾아본다.** kit 은 모든 페이지가 함께 쓰는 CSS, SVG 정의, 스크립트다. 원본에는 표시 한 줄만 쓰고 `kit/render.mjs` 가 그 자리에 kit 을 넣는다. 그리는 규칙은 [draw](../steps/50-draw.md), 모양 규칙은 [style](style.md).

출처: kit 은 visual-explainer v0.14.0(MIT, `kit/LICENSE`)의 것이다. 보고와 증거 부품, 한글 글꼴, 표준 문서 모양, 인쇄는 show 가 `kit/show.css` 로 더했다. kit 의 CSS, JS, `.mjs` 원본은 페이지를 쓰려고 읽지 않는다. 이 문서와 렌더 오류가 필요한 것을 말한다.

## 원본

```html
<!doctype html>
<html lang="ko">
<head>
<title>읽기의 94% 는 DB 에 닿지 않습니다</title>
<link rel="stylesheet" href="kit.css" data-ve-kit>
<style>/* 이 페이지의 CSS 만 */</style>
</head>
<body><main>
  <header>
    <p class="eyebrow">읽기 경로</p>
    <h1><span class="num">94%</span> 는 DB 에 닿지 않습니다</h1>
    <p class="lead">한 문장. <b>핵심 한 구절.</b></p>
    <p class="meta">서비스, 출처, 기간</p>
  </header>
  <figure>
    <div class="frame"><svg class="ve-svg" viewBox="0 0 800 300" aria-label="그림이 보이는 것">...</svg></div>
    <figcaption><span class="fig-n">그림 1</span>주장 한 문장.</figcaption>
  </figure>
  <section>
    <h2>결론을 말하는 절 제목</h2>
    ...
  </section>
  <section class="sources" aria-label="근거"><p class="ve-label caps">근거</p><p><code>src/cache/user.ts:14</code></p></section>
</main></body>
</html>
```

골격은 `assets/page.src.html`(빠른 보기)과 `assets/report.src.html`(보고)이다. 렌더러가 charset, viewport, 파비콘, kit CSS 와 스크립트, SVG 정의(`#ve-ah` 화살촉, `#ve-node` 채움, `#ve-w-on` / `#ve-w-off` 와플 칸)를 넣는다. 토큰은 `var(--accent)`, `var(--s-4)` 처럼 쓰고, 페이지의 `:root { --accent: ... }` 가 kit 을 이긴다.

## 그림 부품

| 부품 | 마크업 |
|---|---|
| 상자 | `<g class="ve-n [is-key]"><rect class="sh"/> [<path class="gl"/>] <text/> [<text class="sub"/>]</g>`. 글자는 `y` 에 가운데. 저장소는 `path.sh` + `ellipse.sh.lid`. 종류 이름은 `<text class="ve-kind">` |
| 화살표 | `<path class="ve-e [is-hot\|is-async]"/>`(화살촉 포함) + `<text class="ve-el [l\|r]">동사</text>`. 화살표를 상자보다 먼저 그린다 |
| 경계, 칸, 축 | `rect.ve-bnd` + `text.ve-bnd-t` 꼬리표. `rect.ve-slot`(`.is-on` 이면 찬 칸). `.ve-axis` 선 + `text.ve-axis-t` |
| 표시 | `.is-new`, `.is-gone` 을 `.ve-n` 이나 `.ve-e` 에. 막힌 화살표는 `<text class="ve-x">x</text>` |
| 함께 밝히기, 단계 넘기기 | `data-ref`, `.ve-steps` 와 `data-s`. 링크로 건네는 페이지에만([interactive](../variants/interactive.md)) |
| 번호 표시, 치수 | `.ve-co`, `path.ann`, `.ve-dim`([draw](../steps/50-draw.md)) |

## 페이지 부품

| 부품 | 마크업 |
|---|---|
| 수치 띠 | `.kpis` 안 `.kpi`: `<span class="ve-label">적중률</span><span class="val">94<span class="unit">%</span></span>` + 데이터 태그 |
| 작은 그림 여럿 | `.cases` 안 `<div class="case" data-st="ok\|warn\|risk">`: 꼬리표, `<h3>`, `<svg class="ve-mini" viewBox="0 0 240 128">`. 바뀐 부분 `.is-st`, 빠진 부분 `.is-off` |
| 상태 꼬리표 | `<span class="chip ok\|warn\|risk">낱말</span>`. 모양(원, 세모, 네모)과 낱말이 함께 상태를 말한다 |
| 확인 범위와 변화 꼬리표 | `<span class="chip is-seen\|is-code\|is-guess\|is-mock">실측</span>` 은 얼마나 믿어도 되는지를 테두리(실선, 옅은 실선, 점선, 점점선)로, `is-new\|is-mod\|is-gone` 은 전과 무엇이 다른지를 기호(+ ~ -)로 말한다. 둘 다 색을 쓰지 않아 상태 꼬리표와 한 줄에 놓여도 섞이지 않는다 |
| 표 | `<div class="ve-table"><table>`. 숫자 칸 `class="num"`, 칸 안 메모는 `<small>`. 보고에서는 `.tw` 도 된다 |
| 접기 | `<details><summary>...</summary>...</details>`. 원자료와 세부 |

## 보고와 증거 부품 (show.css)

| 부품 | 마크업 | 쓰는 곳 |
|---|---|---|
| 센 수 | `.stats` 안 `.stat` 에 `.n`(수)과 `.l`(무엇을 센 수) | 보고 첫 장의 센 판정 |
| 직접 볼 곳 | `<div class="verify">` 안 `<p class="ve-label">직접 확인해 주실 곳</p>` 과 `<ol>`, 항목마다 `<b>`(틀리면 깨지는 것)와 근거 자리 링크 | 보고 첫 장, 셋까지([document §1층 요약](../steps/20-document.md#1층-요약을-쓰는-법)) |
| 항목 목록 | `.items` 안 `.item`: `.key`(`.code`, `.name`)와 `.val`(사실, `.act` 에 조치나 판정). 묶음은 `.grp` 에 `.gh`(그룹 이름)와 `.glist` 의 `.row` | 개선 보고와 명세 대조의 목록([document §표를 쓸 자리](../steps/20-document.md#표를-쓸-자리와-쓰지-말-자리)) |
| 발견 카드 | `<article class="finding">`: `<header>` 에 `.sev`(`s1` 심각, `s2` 중요, `ok` 기준)와 `<h3>`, 사진, `.body` 의 `<dl>`(무엇이, 근거, 겪는 장면, 처방), 정할 것이 있으면 끝에 번호, 질문, 추천 | 발견 하나가 카드 하나 |
| 전후 짝 | `<div class="pair">` 안 `<figure>` 둘: `.lab.b`(전), `.lab.a`(후), `<img>`, `<figcaption>` | 같은 범위로 찍은 두 장([output §전후 짝](../steps/60-output.md#전후-짝)). 링크 페이지에서 `data-compare` 를 달면 슬라이더와 차이 보기가 생긴다([interactive §겹쳐 보기](../variants/interactive.md#겹쳐-보기)) |
| 화면 한 장 | `<figure class="shot"><img ...><figcaption>...</figcaption></figure>` | 비교 없는 실제 화면 |
| 근거 칸 | `<div class="evidence">DB    orders.status = PAID\n화면  data-status="PENDING"</div>` | 저장된 값과 화면 값, 파일과 줄 |
| diff | `<!--diff:id--><!--/diff:id-->` 자리에 `scripts/diff-html.py --into` 가 `.df` 조각을 넣는다. 구간 위 이유 한 줄은 `<p class="why">` | 바뀐 코드와 문서([figures §diff](figures.md#diff)) |
| 참조 코드, 절 번호 | `<span class="rc">R-1</span>`, `<h2><span class="n">2.</span>...</h2>`, `<h3><span class="n">2-1</span>...</h3>`, 절 부제 `<p class="sub">` | 보고([document §참조 코드](../steps/20-document.md#참조-코드)) |
| 작업자용 절 | `<section id="internal">`. 골격 끝의 스크립트가 `?internal` 없이 열면 지운다 | 받는 사람이 둘일 때 |
| 이미지 페이지 | `<html data-image[="mid"\|"dense"]>`. 큰 숫자는 `.stat` 에 `.l`, `.n`(단위 `<small>`), `.d`(비교 기준), 각주는 `<div class="foot">`, 번호는 `<span class="no">1</span>`(`kit/image.css`) | PNG 로 건넬 한 장([build §이미지로 건넬 페이지](../steps/40-build.md#이미지로-건넬-페이지)) |

## 데이터 태그

태그가 그것이 말하는 SVG 가 된다. `<ve-bars>` 와 `<ve-waffle>` 은 `.kpi` 나 `<figure>` 안에, `<ve-stack>` 은 `.frame` 안에 둔다(좁은 화면에서 가로로 밀린다). `label` 은 화면 낭독기가 그림 대신 읽는 문장이다.

```html
<ve-bars unit="ms" max="9" label="적중 1ms, 실패 9ms"><ve-bar value="1" hot>적중</ve-bar><ve-bar value="9">실패</ve-bar></ve-bars>
<ve-waffle value="94" note="6 실패" label="100번 중 94번 Redis 적중"></ve-waffle>
<ve-stack unit="k" label="10만 읽기 중 6천을 Postgres 가 받는다"><ve-bar value="94">Redis</ve-bar><ve-bar value="6" hot>Postgres</ve-bar></ve-stack>
```

- **막대**: 쓴 순서대로, 0 부터, 값마다 단위와 함께. `hot` 은 중요한 막대. 같은 `max` 의 차트끼리 축이 같다. 라벨 9자, 값(단위 포함) 6자까지이고 넘으면 렌더 오류다
- **와플**: `value` 는 0~100 정수. `note` 가 꺼진 칸을 말한다
- **쌓기**: 막대 하나를 비율로 나눈다. 좁은 조각의 라벨은 한 줄 내려간다

`<ve-flow>` 는 상자와 화살표를 격자에 놓는다. 좌표를 쓰지 않고 자기 `.frame` 을 가져온다.

```html
<figure>
  <ve-flow label="API 가 Redis 를 묻고, 없으면 Postgres 를 읽는다">
    <ve-node id="api" at="1 1" sub="user-service" key>API</ve-node>   <!-- at="열 행" -->
    <ve-node id="redis" at="2 1">Redis</ve-node>
    <ve-node id="pg" at="1 2" shape="db">Postgres</ve-node>
    <ve-edge from="api" to="redis" label="키 조회"/>
    <ve-edge from="api" to="pg" label="없음, 9ms" hot/>
  </ve-flow>
  <figcaption>...</figcaption>
</figure>
```

표시는 `key`, `hot`, `async`, `new`, `gone`. `key` 는 그림의 주장을 싣는 상자 하나에만 단다. 단계가 한 행에 다 안 들어가면 다음 행도 1열에서 시작한다(`at="4 2"`, `"3 2"` 로 되돌아오지 않는다). 화살표 라벨은 12자 안팎까지. 렌더 오류는 줄을 짚는다(`line 42 <ve-bar>: value="-3" is negative`).

## Vega-Lite 차트

`<figure>` 안에 `<script type="application/vnd.vegalite+json" aria-label="…">` 로 스펙을 쓰면 렌더가 정적 SVG 로 그려 넣는다. 데이터는 `data.url` 로 `data/` 의 파일을 읽는다. 언제 쓰나, 레시피, 함정은 [vega-lite](vega-lite.md).

## show 데이터 태그 (forms.mjs)

글로 쓰면 문장이 되는 정보를 값만 적어 그림으로 바꾼다. 좌표는 렌더러가 계산한다. 어느 정보에 어느 태그인지는 [forms](forms.md). 모두 `<figure>` 안에 두고 `label` 을 단다.

```html
<ve-line x="v1.0, v1.1, v1.2, v1.3" unit="ms" label="p95 가 820 에서 310 으로">
  <ve-series name="p95" hot>820 760 410 310</ve-series>
  <ve-series name="p50">300 290 180 150</ve-series>
  <ve-mark at="v1.2">캐시 도입</ve-mark>
</ve-line>

<ve-shift unit="ms" better="lower" label="p95 820 에서 310, 로그인 400 에서 520">
  <ve-row from="820" to="310" hot>p95 지연</ve-row>
  <ve-row from="400" to="520">로그인</ve-row>
</ve-shift>

<ve-timeline label="v1.0 부터 v1.2 까지">
  <ve-event at="2026-07-01">v1.0<small>첫 배포</small></ve-event>
  <ve-event at="2026-08-30" lane="서버" key>캐시<small>읽기의 94% 가 DB 를 건너뜀</small></ve-event>
</ve-timeline>

<ve-tree mono label="바뀐 폴더">
  <ve-item>src<ve-item new note="TTL 30초">cache</ve-item><ve-item gone>legacy</ve-item></ve-item>
</ve-tree>

<ve-matrix cols="v1.0, v1.2, v1.4" key="v1.4" label="기능이 버전마다 있는지">
  <ve-row name="캐시">no yes yes</ve-row>
  <ve-row name="오프라인 보기" note="앱만">no part yes</ve-row>
  <ve-row name="응답">3초 이내 | 1초 이내 | 1초 이내</ve-row>
</ve-matrix>

<ve-quad x="노력 적음, 노력 많음" y="효과 작음, 효과 큼" q="바로 한다, 계획한다, 미뤄도 된다, 뺀다" label="...">
  <ve-dot at="20 80" hot>캐시 무효화</ve-dot>
</ve-quad>

<ve-seq label="앱이 API 를 부르고 API 가 캐시를 먼저 본다">
  <ve-actor id="app">앱</ve-actor><ve-actor id="api" key>API<small>orders.ts</small></ve-actor><ve-actor id="c">캐시</ve-actor>
  <ve-msg from="app" to="api">GET /orders</ve-msg>
  <ve-msg from="api" to="api">토큰 검사</ve-msg>
  <ve-msg from="api" to="c" hot>키 조회</ve-msg>
  <ve-msg from="c" to="api" back>없음</ve-msg>
</ve-seq>
```

- **추세 `<ve-line>`**: `x` 는 쉼표로 가른 시점. 값은 공백이나 「쉼표 + 공백」으로 가르고 `1,200` 의 쉼표는 자릿수다. 축은 0 부터이고, 음수가 있으면 `from` 을 준다. 선 이름은 끝점 옆에 붙어 범례가 없다. 선이 하나이고 점이 여덟까지면 점마다 값이 붙는다. `x` 가 둘이면 양 끝에 값이 붙는 기울기 그림이다. `<ve-mark at>` 은 그 시점에 세로 점선과 사건 이름
- **전후 `<ve-shift>`**: 항목마다 전 값의 세로 막대에서 후 값으로 가는 화살표를 0 부터의 같은 눈금에 그린다. 화살촉이 방향을 말해 범례 없이 읽히고, 값이 같으면 동그라미 하나다. 값 옆에 바뀐 비율이 붙고, `better="lower"` 나 `higher` 면 좋아진 것은 화살표와 비율이 초록, 나빠진 것은 빨강이다. 단위가 다른 지표는 태그를 나눈다
- **타임라인 `<ve-timeline>`**: 쓴 순서가 시간 순서다. `at` 이 날짜(`2026-10-22`, `2026-10`)면 사이가 긴 만큼 줄 사이가 넓어지고 「3주 뒤」 가 붙는다. 하나에 `lane` 을 주면 모두 준다. 레인마다 열이 생기고 좁은 화면에서는 꼬리표가 된다. 표시는 `key`, `new`, `gone`
- **나무 `<ve-tree>`**: `<ve-item>` 을 겹쳐 쓴다. `note` 는 이름 옆 흐린 설명, `new` 와 `gone` 은 꼬리표, `key` 는 강조색. 경로와 파일이면 `mono`
- **행렬 `<ve-matrix>`**: 칸은 `yes`, `part`, `no`(찬 원, 반 찬 원, 빈 원), `-`(해당 없음), 그 밖의 글이다. 칸에 공백이 들면 `|` 로 가른다. 쓴 기호만 범례에 나오고 낱말은 `yes="지원"` 처럼 바꾼다. `key` 열과 `hot` 행이 강조된다
- **2x2 `<ve-quad>`**: `at="x y"` 는 0~100. `x`, `y` 는 낮은 쪽과 높은 쪽 이름, `q` 는 왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래 칸 이름. 점 이름은 그 점이 든 칸 안에서 다른 점과 이름을 피해 놓인다
- **범위 대조 `<ve-scope asked="요청 한 줄">`**: `<ve-area kind="asked|outside|reach" sure="seen|code|guess" note="…">이름</ve-area>`. 세 칸(요청한 것, 요청 밖에서 바뀐 것, 영향이 닿는 곳)이고 요청 밖 칸은 주의 색 테두리다. 칸이 비면 「없음」 이 나온다. 요청 밖과 영향은 `note` 가 있어야 하고, `hot` 은 강조. 초안은 `scripts/scope.mjs`
- **순서도 `<ve-seq>`**: `<ve-actor>` 가 쓴 순서로 열이 되고 `<ve-msg>` 가 쓴 순서로 아래로 내려간다. 자기에게 보내면 고리, `back` 이나 `async` 는 점선, `hot` 은 강조. 메시지 라벨이 두 열 사이보다 길면 경고가 난다

## 프로젝트 지도 - `<ve-map>`

공용 공간에 둔 프로젝트 지도를 끼우고 이번에 바뀐 상자만 칠한다. 지도를 만들고 올리는 법은 [pages §프로젝트 지도](pages.md#프로젝트-지도).

```html
<ve-map project="clozer-crm" mark="cand notify" new="retry">저장과 알림이 바뀌었고, 명단 쓰기는 그대로입니다.</ve-map>
```

- `mark` 의 상자는 굵은 강조 테두리, `new` 의 상자는 점선이다. 지도에 없는 이름이면 렌더 오류가 지도의 상자 이름을 알려 준다
- 안에 쓴 글은 지도의 캡션을 바꾼다. 비우면 지도 원본의 캡션이 그대로 나온다
- 지도 원본의 `<style>` 은 따라오지 않는다. 지도는 kit 부품으로만 그린다

## 화면 캔버스 - `<ve-canvas>`

화면을 거쳐 가는 흐름을 링크로 건네는 문서 안에 끼운다. 캔버스 폴더는 `scripts/canvas/canvas.mjs build` 로 먼저 만든다. 쓰는 법과 제약은 [canvas §문서에 끼우기](../variants/canvas.md#4-문서에-끼우기).

```html
<figure>
  <ve-canvas src="canvas" label="가입부터 첫 주문까지 단계별 실제 화면" height="720"></ve-canvas>
  <figcaption><span class="fig-n">그림 2</span>...</figcaption>
</figure>
```

## 결정

고르는 칸이나 보내기 버튼은 없다. 번호, 질문, 추천을 그림에 적고 대화로 받는다. 짓는 법은 [output §결정을 그림에 넣기](../steps/60-output.md#결정을-그림에-넣기).

```html
<div class="my-dec" data-decide><span class="no">1</span> <b>목록과 상세의 결제 상태를 같은 값으로 맞출까요</b> <span class="chip ok">추천: 맞춘다</span></div>
```
