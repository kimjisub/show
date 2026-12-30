<div align="center">
  <h1>show</h1>
  <p>頭の中で描き直さないと読めない答えを図に変えるエージェントスキルです。構成図、チャート、前後比較、実際の画面、diff を描きます。</p>
  <p><a href="README.md">English</a> | <a href="README.ko.md">한국어</a> | <b>日本語</b> | <a href="README.zh-CN.md">简体中文</a></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License: MIT"></a>
    <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkimjisub%2Fshow%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&style=flat-square&color=287A3D" alt="Version"></a>
    <a href="https://github.com/kimjisub/show/stargazers"><img src="https://img.shields.io/github/stars/kimjisub/show?style=flat-square" alt="Stars"></a>
    <img src="https://img.shields.io/badge/Claude%20Code-supported-6B5B95?style=flat-square" alt="Claude Code">
    <img src="https://img.shields.io/badge/Codex%20%7C%20Gemini%20CLI%20%7C%20Hermes-skill%20folder-222222?style=flat-square" alt="Other agents">
  </p>
</div>

<p align="center"><img src="docs/images/hero.jpg" alt="左: ターミナルにアスキーの箱で描いたエージェントの答え。右: 同じ答えを数字 3 つとフロー図で描いた show の画像" width="960"></p>

```
> 読み取りがキャッシュをどう通るか見せて
> 直近 4 回のリリースで p95 レイテンシを比べて
> 変わったことと、頼んでいないのに変わったことを報告して
> Slack に貼る画像でちょうだい
```

## なぜ作ったか

エージェントの出力は文章で届きます。答えが構造、流れ、数字の組、前後比較であるとき、読む人は 1 行ずつ読みながら頭の中で図を組み立て直すことになります。エージェントが代わりにアスキーの箱を描くと、ターミナルが狭かったりラベルが英字以外だったりした途端に行が折れ、桁がずれます。

show は読む人がつまずく箇所を見つけ、その箇所を代わりに描きます。結果は会話の中でそのまま見える PNG です。保管したり人に渡したりする文書なら、同じソースからファイル 1 つで完結する HTML(どこでも開け、スマートフォンでも読め、外部へリクエストしません)や A4 の PDF も作れます。レンダラーがすべてのページをヘッドレスブラウザで開き、ラベルの重なり、図からはみ出した文字、つぶれたスクリーンショット、小さすぎる文字を弾きます。2 つの版をスライドして見比べたり、手順を一つずつ送ったりしないと違いが見えないときは、それができるページのリンクを図に添えます。決定は番号と推奨を付けて図に入れ、受け取った人は会話で答えます。

## 何を描くか

| | |
|---|---|
| <img src="docs/images/demo-flow.jpg" alt="画像: 読み取りの 94% は DB に届かない。数字 3 つと、アプリ、API、Redis、Postgres のフロー図" width="420"> | <img src="docs/images/demo-line.jpg" alt="画像: p95 レイテンシが 820ms から 310ms に下がった。4 回のリリースの折れ線とキャッシュ導入の印" width="420"> |
| **構造と流れ。** グリッドに置いた箱と矢印の横に、大事な数字を添えます。 | **推移。** リリースを横軸にした線に、値を動かした出来事を印します。 |
| <img src="docs/images/demo-scope.jpg" alt="画像: 依頼の外で 2 か所が変わった。依頼したこと、依頼の外で変わったこと、影響が届く所の 3 列" width="420"> | <img src="docs/images/demo-seq.jpg" alt="画像: 決済がタイムアウトしたらもう一度試す。アプリ、注文、決済の間のシーケンス図" width="420"> |
| **範囲の照合。** 依頼したこと、依頼の外で変わったこと、影響が届く所を、確認の仕方と一緒に分けます。 | **順序。** サービス間の呼び出しを順に描き、変わった呼び出しを強調します。 |

どれも韓国語で書いた短いページソースからスキルがレンダリングした画像です。ページの本文は会話の言語に従いますが、kit 自体のラベル(凡例、タグ)は今のところ韓国語です。[FAQ](#faq) を参照してください。

エージェントが選ぶ部品は次のとおりです。

| 必要なもの | show が使うもの |
|---|---|
| 構造、データの流れ、状態 | `<ve-flow>` の箱と矢印、番号付きのステップ、リンク先ページでのステップ再生、手描きの SVG |
| 数字 | `<ve-bars>`、`<ve-waffle>`、`<ve-stack>`、`<ve-line>`、`<ve-shift>`(前から後へ)、データファイルをそのまま描く Vega-Lite |
| 順序と時間 | `<ve-seq>` シーケンス図、`<ve-timeline>` |
| 比較と選択 | `<ve-matrix>`、`<ve-quad>`(2x2)、並べた前後スクリーンショット、リンク先ページでのスライダーと差分表示 |
| 変更レビュー | `<ve-scope>`(依頼、依頼外、影響)、レンダリングした `git diff`、`<ve-tree>` |
| 画面 | 番号を付けた実際の画面、次へ進むボタンから矢印が伸びる画面キャンバス |
| レポート | 数えた判定、番号付きの決定、スマートフォン表示、A4 印刷と PDF |

## インストール

### Claude Code

```
/plugin marketplace add kimjisub/show
/plugin install show@show
```

`/show:show` で呼び出せます。答えに図が必要なときはエージェントが自分で使います。プラグインには、新しいセッションに図の渡し方を伝える `UserPromptSubmit` フックが入っています。[agent-kit](https://github.com/kimjisub/agent-kit) を使っているなら `show@jisub` もこのリポジトリを指します。

### Codex、Gemini CLI、Cursor、Hermes などのエージェント

show は `SKILL.md` フォルダーと Node スクリプトでできています。[skills CLI](https://github.com/vercel-labs/skills) で入れられます。

```bash
npx skills add kimjisub/show
```

`skills/show/` をエージェントのスキルフォルダーにコピーしても動きます。[skillshare](https://github.com/runkids/skillshare) なら `skillshare install kimjisub/show/skills/show` です。

### 最初の 1 回

```bash
# マシンごとに 1 回: ~/.show、Playwright、ローカルサーバー
node <スキルフォルダー>/scripts/show.mjs setup

# 再起動後もサーバーを動かしておくなら
node <スキルフォルダー>/scripts/show.mjs setup --service
```

| 必要なもの | 使う所 |
|---|---|
| Node.js 18 以上 | レンダリング(`kit/render.mjs`)とローカルサーバー(`scripts/show.mjs`)。入れる npm パッケージはありません |
| Playwright | レンダリング後の画面チェック、スクリーンショット、PNG 出力。`setup` が `~/.show` に 1 回入れ、なければインストール済みの Chrome を使います |
| Python 3、Pillow | diff の描画、長いスクリーンショットの連結 |
| Chrome | 印刷チェック。`pdftoppm` があればページごとの PNG も書き出します |

## 仕組み

1. **つまずく箇所を見つける。** 読む人が文章からは思い描けないもの(大きさ、順序、構造、変化)を特定します。文章で十分読める所は文章のままにします。
2. **本物の材料を集める。** 画面は動いているアプリから撮り、diff は `git diff` から、数字は実際のクエリから取ります。説明のために作った例は作った例だと明記します。
3. **ページソースを書く。** `<ve-flow>` や `<ve-line>` などの kit タグで短い `*.src.html` を書きます。座標はレンダラーが計算するので、エージェントはピクセルではなく値を書きます。
4. **レンダリングして検査する。** `kit/render.mjs` が CSS、フォント、スクリプト、画像をファイル 1 つにまとめ、スマートフォン幅とデスクトップ幅で開いて、ラベルの重なり、はみ出し、つぶれた画像、小さな文字をエラーにします。`--png` は 1400x1050 の画像、`--pdf` は A4 の PDF を作ります。
5. **渡す。** エージェントが PNG を自分で開いて確かめてから、答えに貼ります。`show.mjs publish` はページと PNG をローカルの共有スペースにも置き、`127.0.0.1:4580/p/<id>/` で配信します。別の端末で見る人と、残しておく文書のためのものです。

サーバーは 127.0.0.1 だけにバインドします。ほかの端末から開けるようにする方法(VPN、リバースプロキシ)は環境に任せ、決めたアドレスを `show.mjs config public <url>` で伝えます。

## 中身

```
.claude-plugin/        plugin.json と単一プラグインのマーケットプレイス
hooks/hooks.json       UserPromptSubmit フック: 図の渡し方を伝える
skills/show/
  SKILL.md             入口: 目的、原則、手順
  steps/               文書、組み立て、描画、出力
  catalogs/            図の選び方、データタグ、ページレシピ、スタイル、Vega-Lite
  variants/            変更レポート、データ、画面、図面、スライダーとステップ、画面キャンバス
  assets/              ページ、レポート、画像の骨組み
  kit/                 CSS、SVG 定義、スクリプト、レンダラー、画面チェック、PNG と PDF の出力、同梱フォント
  scripts/             共有スペースのサーバー、スクリーンショット、diff の HTML 化、マーク、連結
docs/images/           README の画像
```

## FAQ

**スキルの文書とページのラベルはなぜ韓国語なのですか?**
show は韓国語で作られ、毎日韓国語で使われています。エージェントが読む指示、判定の言葉、kit のラベルが韓国語です。ページの内容は会話の言語に従うので、英語や日本語で頼むとその言語のページになり、kit のラベルがいくつか韓国語で残ります。kit ラベルの英語対応はロードマップにあります。

**Claude Code は必須ですか?**
いいえ。`SKILL.md` フォルダーを読めて Node を実行できるエージェントなら動きます。プロンプトフックと任意の Stop フック(`show.mjs nudge install`)だけが Claude Code 専用です。

**ページはインターネットにアクセスしますか?**
いいえ。CSS、フォント、スクリプト、画像をファイルに埋め込むので、オフラインでも開けて内容が変わりません。例外は画面キャンバスだけで、自分のフレームの中で esm.sh から React Flow を読み込みます。

**なぜ Mermaid を使わないのですか?**
kit が SVG を自前で描くことで、レンダラーがラベルと箱を 1 つずつ測り、壊れた図を誰かが見る前に止められるからです。

## ロードマップ

- kit ラベルの英語対応
- 手書きの HTML の代わりに、決まった部品からページを組み立てる部品カタログ

## コントリビュート

Issue と Pull Request を歓迎します。変更のレンダリング、検査、バージョンの上げ方は [CONTRIBUTING.md](CONTRIBUTING.md) にあります(英語)。リリースノートは [CHANGELOG.md](CHANGELOG.md) です。

## クレジット

kit、図の原則、スタイルガイド、ページレシピは Nico Bailon の [visual-explainer](https://github.com/nicobailon/visual-explainer) v0.14.0(MIT)から始まり、この手順に合わせて書き直しました。元の表示は `skills/show/kit/LICENSE` にあります。PNG 用フォント ShowKo は [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 のサブセットで、SIL OFL 1.1 に従います(`skills/show/kit/fonts/OFL.txt`)。チャートは [Vega](https://github.com/vega/vega) 6.4 と [Vega-Lite](https://github.com/vega/vega-lite) 6.5 を `skills/show/kit/vendor/vega.mjs` 1 ファイルにまとめて使い、BSD-3-Clause です(`skills/show/kit/vendor/VEGA-LICENSE`)。

## ライセンス

[MIT](LICENSE)
