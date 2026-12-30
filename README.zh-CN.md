<div align="center">
  <h1>show</h1>
  <p>把需要在脑中重新画一遍才能看懂的回答,变成图片的 Agent 技能。可以画结构图、图表、前后对比、真实截图和 diff。</p>
  <p><a href="README.md">English</a> | <a href="README.ko.md">한국어</a> | <a href="README.ja.md">日本語</a> | <b>简体中文</b></p>
  <p>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="License: MIT"></a>
    <a href=".claude-plugin/plugin.json"><img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkimjisub%2Fshow%2Fmain%2F.claude-plugin%2Fplugin.json&query=%24.version&label=version&style=flat-square&color=287A3D" alt="Version"></a>
    <a href="https://github.com/kimjisub/show/stargazers"><img src="https://img.shields.io/github/stars/kimjisub/show?style=flat-square" alt="Stars"></a>
    <img src="https://img.shields.io/badge/Claude%20Code-supported-6B5B95?style=flat-square" alt="Claude Code">
    <img src="https://img.shields.io/badge/Codex%20%7C%20Gemini%20CLI%20%7C%20Hermes-skill%20folder-222222?style=flat-square" alt="Other agents">
  </p>
</div>

<p align="center"><img src="docs/images/hero.jpg" alt="左: 终端里用 ASCII 方框画出的 Agent 回答。右: 同一个回答用 show 画成三个数字加一张流程图" width="960"></p>

```
> 给我看一次读取是怎么经过缓存的
> 对比最近四次发布的 p95 延迟
> 汇报改了什么,以及我没要求却被改动的地方
> 做成能发到 Slack 的图片
```

## 为什么

Agent 的输出是文字。当答案是结构、流程、一组数字或前后对比时,读的人只能一行行读,在脑中把图重新拼出来。Agent 改画 ASCII 方框的话,终端一窄或者标签不是英文,线就会折断、格子就会错位。

show 找到读者卡住的地方,替他把那里画出来。结果是一张在对话里直接能看的 PNG。如果是要保存或转交的文档,同一份源码也能渲染成一个自包含的 HTML 文件(在哪都能打开,手机上也能读,不发任何外部请求)或 A4 PDF。渲染器会用无头浏览器打开每一页,拦下标签重叠、文字溢出图外、被压扁的截图和小到看不清的文字。如果差异要滑动对比两个版本或逐步翻看才能看清,图片会附上可以这样查看的页面链接。需要决定的事项会带编号和推荐画进图里,收到的人直接在对话里回答。

## 能画什么

| | |
|---|---|
| <img src="docs/images/demo-flow.jpg" alt="图片: 94% 的读取不会到达数据库。三个数字加应用、API、Redis、Postgres 的流程图" width="420"> | <img src="docs/images/demo-line.jpg" alt="图片: p95 延迟从 820ms 降到 310ms。四次发布的折线图并标出引入缓存的版本" width="420"> |
| **结构与流程。** 网格上的方框和箭头,旁边标上关键数字。 | **趋势。** 以发布为横轴的折线,标出让数值变化的事件。 |
| <img src="docs/images/demo-scope.jpg" alt="图片: 需求之外有两处被改动。分为要求的、需求外改动的、影响所及的三栏" width="420"> | <img src="docs/images/demo-seq.jpg" alt="图片: 支付超时后会再试一次。应用、订单、支付之间的时序图" width="420"> |
| **范围核对。** 把要求的、需求之外改动的、影响所及的分开,并标明各自是怎么确认的。 | **时序。** 按顺序画出服务之间的调用,并突出改动的那一次调用。 |

这些都是技能用很短的韩语页面源码渲染出来的图片。页面正文跟随对话所用的语言,kit 自带的标签(图例、标记)目前是韩语,见 [FAQ](#faq)。

Agent 会从这些部件里挑选:

| 需要表达 | show 用的部件 |
|---|---|
| 结构、数据流、状态 | `<ve-flow>` 方框和箭头、分步回放、手绘 SVG |
| 数字 | `<ve-bars>`、`<ve-waffle>`、`<ve-stack>`、`<ve-line>`、`<ve-shift>`(从前到后)、直接读数据文件的 Vega-Lite |
| 顺序与时间 | `<ve-seq>` 时序图、`<ve-timeline>` |
| 比较与选择 | `<ve-matrix>`、`<ve-quad>`(2x2)、并排的前后截图,链接页面上还有滑块和差异视图 |
| 变更审阅 | `<ve-scope>`(要求、需求外、影响)、渲染后的 `git diff`、`<ve-tree>` |
| 界面 | 带编号标注的真实截图、从"下一步"按钮连出箭头的界面画布 |
| 报告 | 统计后的结论、带编号的决定、手机布局、A4 打印和 PDF |

## 安装

### Claude Code

```
/plugin marketplace add kimjisub/show
/plugin install show@show
```

用 `/show:show` 调用;回答需要图时,Agent 也会自己用它。插件附带一个 `UserPromptSubmit` 钩子,告诉每个新会话怎样把图交给读者。如果你在用 [agent-kit](https://github.com/kimjisub/agent-kit),`show@jisub` 也指向这个仓库。

### Codex、Gemini CLI、Cursor、Hermes 等其他 Agent

show 就是一个 `SKILL.md` 文件夹加 Node 脚本。用 [skills CLI](https://github.com/vercel-labs/skills) 安装:

```bash
npx skills add kimjisub/show
```

也可以把 `skills/show/` 复制到 Agent 的技能目录。用 [skillshare](https://github.com/runkids/skillshare) 的话是 `skillshare install kimjisub/show/skills/show`。

### 首次运行

```bash
# 每台机器一次: ~/.show、Playwright、本地服务器
node <技能目录>/scripts/show.mjs setup

# 如需重启后也保持服务器运行
node <技能目录>/scripts/show.mjs setup --service
```

| 依赖 | 用途 |
|---|---|
| Node.js 18+ | 渲染(`kit/render.mjs`)和本地服务器(`scripts/show.mjs`)。不需要安装 npm 包 |
| Playwright | 渲染后的画面检查、截图、PNG 输出。`setup` 会在 `~/.show` 装一次,没有时退回到已安装的 Chrome |
| Python 3、Pillow | 绘制 diff、拼接长截图 |
| Chrome | 打印检查。有 `pdftoppm` 时还会逐页导出 PNG |

## 工作原理

1. **找到卡点。** 确定读者从文字里想象不出来的东西:大小、顺序、结构、变化。文字已经读得懂的部分保持文字。
2. **收集真实材料。** 截图来自正在运行的应用,diff 来自 `git diff`,数字来自真实查询。为了说明而编的例子会标明是虚构示例。
3. **写页面源码。** 用 `<ve-flow>`、`<ve-line>` 等 kit 标签写一个简短的 `*.src.html`。坐标由渲染器计算,Agent 只写数值,不写像素。
4. **渲染并检查。** `kit/render.mjs` 把 CSS、字体、脚本和图片内联成一个文件,按手机和桌面宽度打开,把标签重叠、溢出、压扁的图片和过小的文字当作错误报出来。`--png` 生成 1400x1050 的图片,`--pdf` 生成 A4 PDF。
5. **交付。** Agent 先自己打开 PNG 检查,再把它放进回答。`show.mjs publish` 还会把页面和 PNG 放进本地共享空间,通过 `127.0.0.1:4580/p/<id>/` 提供访问,供在其他设备上查看的人和需要保存的文档使用。

服务器只绑定 127.0.0.1。怎样让其他设备访问(VPN、反向代理)由你的环境决定,定好的地址用 `show.mjs config public <url>` 告诉 show。

## 目录结构

```
.claude-plugin/        plugin.json 和单插件 marketplace
hooks/hooks.json       UserPromptSubmit 钩子: 说明怎样交付图片
skills/show/
  SKILL.md             入口: 目的、原则、流程
  steps/               文档、搭建、绘制、输出
  catalogs/            选图、数据标签、页面配方、样式、Vega-Lite
  variants/            变更报告、数据、界面、图纸、滑块与分步、界面画布
  assets/              页面、报告、图片的骨架
  kit/                 CSS、SVG 定义、脚本、渲染器、画面检查、PNG 和 PDF 输出、内置字体
  scripts/             共享空间服务器、截图、diff 转 HTML、标注、拼接
docs/images/           README 图片
```

## FAQ

**为什么技能文档和页面标签是韩语?**
show 是用韩语开发、每天用韩语使用的。Agent 读的说明、结论用词和 kit 的标签都是韩语。页面内容跟随对话语言,所以用中文提问会得到中文页面,只有少数 kit 标签保持韩语。kit 标签的英文支持在路线图中。

**一定要用 Claude Code 吗?**
不用。只要 Agent 能读 `SKILL.md` 文件夹并能运行 Node 就行。只有提示钩子和可选的 Stop 钩子(`show.mjs nudge install`)是 Claude Code 专用的。

**页面会访问互联网吗?**
不会。CSS、字体、脚本和图片都内联在文件里,离线也能打开,内容不会变。唯一的例外是界面画布,它在自己的框架里从 esm.sh 加载 React Flow。

**为什么不用 Mermaid?**
kit 自己画 SVG,渲染器才能逐个测量标签和方框,在任何人看到之前拦下画坏的图。

## 路线图

- kit 标签的英文支持
- 用固定的部件组装页面、代替手写 HTML 的部件目录

## 参与贡献

欢迎提 Issue 和 Pull Request。如何渲染、检查改动并更新版本,见 [CONTRIBUTING.md](CONTRIBUTING.md)(英文)。发布说明见 [CHANGELOG.md](CHANGELOG.md)。

## 致谢

kit、绘图原则、样式指南和页面配方源自 Nico Bailon 的 [visual-explainer](https://github.com/nicobailon/visual-explainer) v0.14.0(MIT),并按本流程重写,原始声明在 `skills/show/kit/LICENSE`。PNG 字体 ShowKo 是 [Pretendard](https://github.com/orioncactus/pretendard) 1.3.9 的子集,遵循 SIL OFL 1.1(`skills/show/kit/fonts/OFL.txt`)。图表使用 [Vega](https://github.com/vega/vega) 6.4 和 [Vega-Lite](https://github.com/vega/vega-lite) 6.5,打包为 `skills/show/kit/vendor/vega.mjs` 一个文件,采用 BSD-3-Clause(`skills/show/kit/vendor/VEGA-LICENSE`)。

## 许可证

[MIT](LICENSE)
