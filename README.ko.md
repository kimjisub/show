<div align="center">
  <h1>show</h1>
  <p>머릿속으로 다시 그려야 읽히는 답을 그림으로 바꾸는 에이전트 스킬입니다. 구조도, 차트, 전후 비교, 실제 화면, diff 를 그립니다.</p>
  <p><a href="README.md">English</a> | <b>한국어</b> | <a href="README.ja.md">日本語</a> | <a href="README.zh-CN.md">简体中文</a></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License: MIT"></a>
    <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkimjisub%2Fshow%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&style=flat-square&color=287A3D" alt="Version"></a>
    <a href="https://github.com/kimjisub/show/stargazers"><img src="https://img.shields.io/github/stars/kimjisub/show?style=flat-square" alt="Stars"></a>
    <img src="https://img.shields.io/badge/Claude%20Code-supported-6B5B95?style=flat-square" alt="Claude Code">
    <img src="https://img.shields.io/badge/Codex%20%7C%20Gemini%20CLI%20%7C%20Hermes-skill%20folder-222222?style=flat-square" alt="Other agents">
  </p>
</div>

<p align="center"><img src="docs/images/hero.jpg" alt="왼쪽은 터미널에 아스키 상자로 그린 에이전트의 답, 오른쪽은 같은 답을 숫자 셋과 흐름도로 그린 show 이미지" width="960"></p>

```
> 읽기 요청이 캐시를 어떻게 거치는지 보여줘
> 최근 배포 네 번의 p95 지연을 비교해줘
> 바뀐 것과, 요청하지 않았는데 바뀐 것을 보고해줘
> 슬랙에 올릴 이미지로 줘
```

## 왜 만들었나

에이전트의 결과는 글로 나옵니다. 답이 구조, 흐름, 숫자 묶음, 전후 비교일 때 읽는 사람은 그 글을 한 줄씩 읽으며 그림을 머릿속에서 다시 그려야 합니다. 에이전트가 대신 아스키 상자를 그리면 터미널 폭이 좁거나 라벨이 한글일 때 줄이 꺾이고 칸이 밀립니다.

show 는 읽는 사람이 막히는 자리를 찾아 그 자리를 대신 그립니다. 결과는 대화에서 바로 보이는 PNG 입니다. 보관하거나 남에게 넘길 문서라면 같은 원본을 파일 하나로 닫힌 HTML(어디서든 열리고 휴대폰에서도 읽히며 바깥으로 요청하지 않습니다)이나 A4 PDF 로도 뽑습니다. 렌더러가 페이지마다 헤드리스 브라우저로 열어 라벨 겹침, 그림 밖으로 나간 글자, 찌그러진 화면, 너무 작은 글자를 막습니다. 두 버전을 밀어 보거나 단계를 넘겨 봐야 차이가 보이면 그렇게 볼 수 있는 페이지 링크를 그림에 더합니다. 결정은 번호와 추천으로 그림에 넣고, 받는 사람은 대화로 답합니다.

## 무엇을 그리나

| | |
|---|---|
| <img src="docs/images/demo-flow.jpg" alt="이미지: 읽기의 94% 는 DB 에 닿지 않습니다. 숫자 셋과 앱, API, Redis, Postgres 흐름도" width="420"> | <img src="docs/images/demo-line.jpg" alt="이미지: p95 지연이 820ms 에서 310ms 로 줄었습니다. 배포 네 번의 추세선과 캐시 도입 표시" width="420"> |
| **구조와 흐름.** 격자에 놓은 상자와 화살표 옆에 중요한 숫자를 붙입니다. | **추세.** 배포를 가로축으로 한 선에 값을 움직인 사건을 표시합니다. |
| <img src="docs/images/demo-scope.jpg" alt="이미지: 요청 밖에서 두 곳이 바뀌었습니다. 요청한 것, 요청 밖에서 바뀐 것, 영향이 닿는 곳 세 칸" width="420"> | <img src="docs/images/demo-seq.jpg" alt="이미지: 결제가 시간 초과되면 한 번 더 시도합니다. 앱, 주문, 결제 사이의 순서도" width="420"> |
| **범위 대조.** 요청한 것, 요청 밖에서 바뀐 것, 영향이 닿는 곳을 확인한 방법과 함께 나눕니다. | **순서.** 서비스 사이의 호출을 순서대로 그리고 바뀐 호출을 강조합니다. |

모두 짧은 페이지 원본에서 스킬이 렌더한 이미지입니다. 페이지 내용은 대화한 언어를 따르고, kit 의 라벨(범례, 꼬리표)은 지금은 한국어입니다.

에이전트가 고르는 부품은 이렇습니다.

| 필요한 것 | show 가 쓰는 것 |
|---|---|
| 구조, 데이터 흐름, 상태 | `<ve-flow>` 상자와 화살표, 번호를 단 단계, 링크 페이지의 단계 넘기기, 직접 그린 SVG |
| 숫자 | `<ve-bars>`, `<ve-waffle>`, `<ve-stack>`, `<ve-line>`, `<ve-shift>`(전에서 후로), 데이터 파일을 그대로 그리는 Vega-Lite |
| 순서와 시간 | `<ve-seq>` 순서도, `<ve-timeline>` |
| 비교와 선택 | `<ve-matrix>`, `<ve-quad>`(2x2), 나란히 둔 전후 화면, 링크 페이지의 슬라이더와 차이 보기 |
| 변경 검토 | `<ve-scope>`(요청, 요청 밖, 영향), 렌더한 `git diff`, `<ve-tree>` |
| 화면 | 번호를 단 실제 화면, 다음으로 가는 버튼에서 화살표가 나가는 화면 캔버스 |
| 보고 | 센 판정, 번호를 단 결정, 휴대폰 화면, A4 인쇄와 PDF |

## 설치

### Claude Code

```
/plugin marketplace add kimjisub/show
/plugin install show@show
```

`/show:show` 로 부르고, 답에 그림이 필요하면 에이전트가 알아서 꺼내 씁니다. 플러그인은 새 세션에 그림 건네는 법을 알려 주는 `UserPromptSubmit` 훅을 함께 넣습니다. [agent-kit](https://github.com/kimjisub/agent-kit) 을 쓰고 있다면 `show@jisub` 도 이 저장소를 가리킵니다.

### Codex, Gemini CLI, Cursor, Hermes 와 다른 에이전트

show 는 `SKILL.md` 폴더와 Node 스크립트로 되어 있습니다. [skills CLI](https://github.com/vercel-labs/skills) 로 설치합니다.

```bash
npx skills add kimjisub/show
```

`skills/show/` 를 그 에이전트의 스킬 폴더에 복사해도 됩니다. [skillshare](https://github.com/runkids/skillshare) 는 `skillshare install kimjisub/show/skills/show` 입니다.

### 처음 한 번

```bash
# 기기마다 한 번: ~/.show, Playwright, 로컬 서버
node <스킬 폴더>/scripts/show.mjs setup

# 재부팅 뒤에도 서버를 띄워 두려면
node <스킬 폴더>/scripts/show.mjs setup --service
```

| 필요한 것 | 쓰는 곳 |
|---|---|
| Node.js 18 이상 | 렌더(`kit/render.mjs`)와 로컬 서버(`scripts/show.mjs`). 설치할 npm 패키지는 없습니다 |
| Playwright | 렌더 뒤 화면 검사, 화면 촬영, PNG 출력. `setup` 이 `~/.show` 에 한 번 설치하고, 없으면 설치된 Chrome 을 씁니다 |
| Python 3, Pillow | diff 그리기, 긴 화면 이어 붙이기 |
| Chrome | 인쇄 확인. `pdftoppm` 이 있으면 쪽마다 PNG 도 뽑습니다 |

## 어떻게 동작하나

1. **막히는 자리를 찾습니다.** 읽는 사람이 글로는 그리지 못하는 것(크기, 순서, 구조, 변화)을 정합니다. 글로 잘 읽히는 대목은 글로 둡니다.
2. **실제 재료를 모읍니다.** 화면은 띄운 앱에서 찍고, diff 는 `git diff` 에서, 숫자는 실제 쿼리에서 가져옵니다. 설명하려고 지어낸 예시는 지어낸 예시라고 표시합니다.
3. **페이지 원본을 씁니다.** `<ve-flow>`, `<ve-line>` 같은 kit 태그로 짧은 `*.src.html` 을 씁니다. 좌표는 렌더러가 계산하므로 에이전트는 픽셀이 아니라 값을 적습니다.
4. **렌더하고 검사합니다.** `kit/render.mjs` 가 CSS, 글꼴, 스크립트, 이미지를 파일 하나에 넣고, 휴대폰 폭과 데스크톱 폭으로 열어 라벨 겹침, 넘침, 찌그러진 이미지, 작은 글자를 오류로 냅니다. `--png` 는 1400x1050 이미지, `--pdf` 는 A4 PDF 를 만듭니다.
5. **건넵니다.** 에이전트가 PNG 를 직접 열어 본 뒤 답에 붙입니다. `show.mjs publish` 는 페이지와 PNG 를 로컬 공용 공간에도 올려 `127.0.0.1:4580/p/<id>/` 로 서빙합니다. 다른 기기에서 보는 사람과 남겨 둘 문서를 위한 것입니다.

서버는 127.0.0.1 에만 묶입니다. 다른 기기에서 열게 하는 방법(VPN, 리버스 프록시)은 환경에 맡기고, 정한 주소를 `show.mjs config public <주소>` 로 알려 줍니다.

## 무엇이 들어 있나

```
.claude-plugin/        plugin.json 과 단일 플러그인 마켓플레이스
hooks/hooks.json       UserPromptSubmit 훅: 그림 건네는 법을 알려 준다
skills/show/
  SKILL.md             시작점: 목적, 원칙, 절차
  steps/               문서, 짓기, 그리기, 출구
  catalogs/            그림 고르기, 데이터 태그, 페이지 레시피, 모양, Vega-Lite
  variants/            변경 보고, 데이터, 화면, 도면, 겹쳐 보기와 단계 넘기기, 화면 캔버스
  assets/              페이지, 보고, 이미지 골격
  kit/                 CSS, SVG 정의, 스크립트, 렌더러, 화면 검사, PNG 와 PDF 출력, 내장 글꼴
  scripts/             공용 공간 서버, 화면 촬영, diff 를 HTML 로, 표시, 이어 붙이기
docs/images/           README 그림
```

## FAQ

**스킬 문서와 페이지 라벨이 왜 한국어인가요?**
show 는 한국어로 만들고 매일 한국어로 씁니다. 에이전트가 읽는 지침, 판정 낱말, kit 의 라벨이 한국어입니다. 페이지 내용은 대화한 언어를 따르므로 영어로 요청하면 영어 페이지에 kit 라벨 몇 개가 한국어로 남습니다. kit 라벨의 영어 지원은 로드맵에 있습니다.

**Claude Code 가 꼭 필요한가요?**
아닙니다. `SKILL.md` 폴더를 읽고 Node 를 돌릴 수 있는 에이전트면 됩니다. 발화 훅과 선택형 Stop 훅(`show.mjs nudge install`)만 Claude Code 전용입니다.

**페이지가 인터넷에 요청하나요?**
아닙니다. CSS, 글꼴, 스크립트, 이미지를 파일 안에 넣어 오프라인에서도 열리고 내용이 바뀌지 않습니다. 예외는 화면 캔버스 하나이고, 자기 프레임 안에서 esm.sh 의 React Flow 를 받습니다.

**Mermaid 를 쓰지 않는 이유는요?**
kit 이 SVG 를 직접 그려야 렌더러가 라벨과 상자를 하나하나 재고, 깨진 그림을 누가 보기 전에 막을 수 있습니다.

## 로드맵

- kit 라벨의 영어 지원
- 손으로 쓰는 HTML 대신 정해진 부품으로 페이지를 조립하는 부품 카탈로그

## 기여

이슈와 PR 을 환영합니다. 바꾼 것을 렌더하고 검사하고 버전을 올리는 방법은 [CONTRIBUTING.md](CONTRIBUTING.md) 에 있습니다. 릴리스 노트는 [CHANGELOG.md](CHANGELOG.md) 입니다.

## 출처

kit, 그림 원칙, 스타일 가이드, 페이지 레시피는 Nico Bailon 의 [visual-explainer](https://github.com/nicobailon/visual-explainer) v0.14.0(MIT)에서 시작해 이 절차에 맞게 다시 썼습니다. 원 고지는 `skills/show/kit/LICENSE` 에 있습니다. PNG 글꼴 ShowKo 는 [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 를 줄인 것이고 SIL OFL 1.1 을 따릅니다(`skills/show/kit/fonts/OFL.txt`). 차트는 [Vega](https://github.com/vega/vega) 6.4 와 [Vega-Lite](https://github.com/vega/vega-lite) 6.5 를 `skills/show/kit/vendor/vega.mjs` 한 파일로 묶어 쓰고 BSD-3-Clause 입니다(`skills/show/kit/vendor/VEGA-LICENSE`).

## 라이선스

[MIT](LICENSE)
