# @szyyw/design

szyyw.xyz 设计语言的共享实现：design tokens、玻璃组件层、右上角工具位（明暗 / 外观 / 语言 / 应用切换器 / 账户菜单）、可插拔背景主题、TechText 字标与交互组件。
纯 CSS/JS、零依赖、无构建步骤，React 与非 React 项目（Flask / 静态页）都能用。设计规范见 [DESIGN.md](DESIGN.md)。

## 功能

- `tokens.css`：颜色、字号、间距等 token；主题 `data-theme` → 配色 `data-palette` → 明暗 `data-scheme` 三层，外加鼠标效果 `data-cursor`
- `components.css`：玻璃面板、按钮、表单、标签页、分段、表格、抽屉、弹层等公开类（清单见 DESIGN.md §11–§13）
- `corner.css`：只含工具位及其弹层，给有自己样式体系、不加载 `components.css` 的应用
- 右上角工具位：`mountChrome` 一次挂齐，也可逐个挂；项目自己的按钮插进同一条
- 外观持久化（cookie / localStorage）与 SSR 首屏不闪
- 背景主题：星云（DotField 点阵，缺省）、光标网格、渐变波浪、侧光、像素爆破、粒子；参数全部可在外观弹层里调
- 鼠标效果：默认 / Target Cursor
- 吸顶标题：`.page-head.sticky` / `.section-head.sticky`（+ 可选 `./sticky-heads`）
- 标签页与分段控件：`.tabs > .tab` / `.seg > button` 滑块分段（+ 可选 `./tabs` 滑动滑块，`mountChrome` 缺省开）
- 手机底部标签栏 `.app-tabbar`（与顶部 `.tabs` 自动互斥）、期间切换器 `.period-nav`
- 组件：Swipe Toast、行菜单、TechText 字标、Squish Switch、Glide Select、Status Mark、Lattice Loader、Gradual Blur、Branched Menu
- 内置 zh / ja / en 文案

## 安装

npm（钉精确 tag）：

```jsonc
// package.json
"dependencies": {
  "@szyyw/design": "github:Szyoo/szyyw-design#v0.34.1"
}
```

CDN（无构建步骤的项目，免 vendoring）：每个 `vX.Y.Z` tag 发布到 `https://design.szyyw.xyz/vX.Y.Z/`，内容即该 tag 的 `git archive`，发布后不再改写（`Cache-Control: immutable`，CORS `*`）。

```html
<link rel="stylesheet" href="https://design.szyyw.xyz/v0.34.1/tokens.css">
<link rel="stylesheet" href="https://design.szyyw.xyz/v0.34.1/components.css">
<script type="module">
  import { mountChrome } from "https://design.szyyw.xyz/v0.34.1/chrome.js";
  mountChrome({ /* … */ });
</script>
```

- URL 写完整的 `vX.Y.Z`，同一页所有文件同一版本（模块之间相对 import，混版本会各加载一份）；建议集中成模板变量 `DESIGN_VERSION`。
- 不要引用 `/latest/`：它只是给人浏览的软链，随时跳版本、只缓存 5 分钟。
- 目录不可列出，文件名以 package.json 的 `files` / `exports` 为准（含子目录 `themes/`、`fonts/`）。

vendoring（复制到项目目录）：只用上游 `sync.sh`，从目标 tag 取脚本，文件清单与该版本一致：

```bash
curl -fsSL https://raw.githubusercontent.com/Szyoo/szyyw-design/v0.34.1/sync.sh \
  | sh -s -- ./static/vendor/szyyw-design v0.28.0
```

它复制运行时文件（清单见 `sync.sh` 的 `FILES`）并写 / 刷新 `VENDORED.md`；第二个参数用 `--local` 可从本机 clone 同步未发版改动。

## 用法

### 一次挂齐：`mountChrome`

```ts
import "@szyyw/design/tokens.css";
import "@szyyw/design/components.css";
import { mountChrome } from "@szyyw/design/chrome";

const chrome = mountChrome({
  background: document.querySelector(".bg-layer"),  // 点阵背景（可省）
  cookiePrefix: "app_",                             // 存储键 → app_theme / app_palette / app_scheme
  locale: "zh",                                     // "zh" | "ja" | "en"
  portal: "https://szyyw.xyz",                      // SSO 门户；非 SSO 应用传 null（不挂切换器与账户菜单）
  appearance: { onChange: (a) => savePrefs(a) },    // 账号级外观持久化
  localeToggle: { locales: ["zh", "ja", "en"], onChange: (l) => setAppLocale(l) },  // 可省
  // techText 缺省开启：.app-title / .wordmark 变 TechText 字标（含之后才插入的标题）；false = 不开
  // tabs 缺省开启：.tabs / .seg 的选中滑块随切换滑动（含之后才插入的标签条）；false = 不开
});
chrome.setLocale("ja");   // 切换器 / 账户菜单 / 明暗 / 外观 / 语言按钮一起换，画布不重建
```

其余选项：`persist`（`"cookie" | "localStorage" | "none"`）、`switcher` / `account`（透传选项，`false` = 不挂）、`appearance.dotField`、`appearance.labels`；完整类型见 `chrome.d.ts`。返回的 handle 含 `appearance` / `switcher` / `account` / `localeToggle` / `techText` / `tabs`。

工具位从左到右的 order：应用切换器 5 · 账户 6 · 明暗 10 · 语言 15 · 外观 20 · 项目按钮（缺省 50）。顶栏用 `.app-header`（或给自己的顶栏加 `.corner-clear`）给工具位让位，不要写死 `padding-right`。

只挂工具位、不要全局样式的应用：加载 `tokens.css` + `corner.css`（代替 `components.css`），JS 照常。

### 项目自己的工具位按钮、toast、行菜单

```js
import { createCornerButton, mountCornerTool } from "@szyyw/design/corner";
const bell = createCornerButton({ icon: BELL_SVG, label: "通知", order: 30, onClick: openInbox });
bell.setBadge(3);      // true = 小圆点；0 / null = 隐藏
// 已有元素：mountCornerTool(el, { order })；工具位下的面板打开时调 claimCornerPanel(close) 互斥

import { toast } from "@szyyw/design/toast";
toast("已保存", { tone: "ok" });                   // ok | err | warn | info；timeout 缺省 3000（0 = 不自动消失）

import { attachMenu } from "@szyyw/design/menu";  // .menu-wrap > button + .menu > .menu-item
attachMenu(button, button.nextElementSibling);
```

### TechText 字标

```js
import { enhanceTechText, mountTechText } from "@szyyw/design/techtext";
const titles = enhanceTechText(".app-title");               // → handle 数组；handle.destroy() 还原
const h = mountTechText(el, { specks: 6, sweep: true });     // 单个元素；sweep 缺省 "loop"
```

`mountChrome` 缺省就增强 `.app-title, .wordmark`，并用 MutationObserver 跟进之后才渲染的标题（React 等框架）、标题移出文档时销毁其 handle；
`techText: false` 关闭，也接受选择器或 `{ selector, ...选项 }`。不调用 `mountChrome` 的页面自己调 `enhanceTechText(".app-title, .wordmark")`（只处理调用时已在文档里的元素）。
启用前后布局零位移，原文字留给读屏。行为细则见 DESIGN.md §14，手测页 `demo/techtext.html`。

### 标题字样

```html
<h1 class="app-title">示例应用</h1>                      <!-- 左上角：Geist 600、纯色、clamp(28px, 7vw, 44px) -->
<h1 class="wordmark" style="font-size: 32px">登录</h1>   <!-- 同字样、不设字号（继承），用于非左上角的标题 -->
<h1 class="app-title">example<span class="grad-text">.com</span></h1>  <!-- 子段可选渐变 -->
```

字体 Geist 随包分发（`fonts/Geist-Variable.woff2`，SIL OFL 1.1，许可见 `fonts/OFL.txt`），`components.css` 用相对 URL `fonts/…` 引用：
CDN 直引、打包器（Vite / Next）从 `node_modules` 打包、`sync.sh` 同步（v0.19.0 起清单含 `fonts/`）都能加载。
自己复制文件时要连 `fonts/` 目录一起放在 `components.css` 旁边；缺了字体时标题回退到正文字体链（Inter / 系统字体），不影响使用。

### 分开挂

```ts
// 点阵背景 + hover 光斑
import { mountDotField, attachSpot } from "@szyyw/design/dotfield";
import { restoreDotFieldSettings } from "@szyyw/design/settings";
const field = mountDotField(document.querySelector(".bg-layer"), restoreDotFieldSettings());
attachSpot();

// 外观一站式（mountChrome 内部即此）：明暗 + 外观弹层 + 点阵背景 + 持久化
import { mountAppearance } from "@szyyw/design/appearance";
const appearance = mountAppearance({
  background: document.querySelector(".bg-layer"),
  cookiePrefix: "app_",
  locale: "zh",
  onChange: (a) => savePrefs(a),               // a：theme（可为 "random"）/ resolvedTheme / palette / scheme / cursor / themeParams
  randomEvery: "day"                           // 主题缺省「随机」：每天换一个（"week" / 毫秒数可选）
});
// 右上角外观弹层可切换主题与鼠标效果，「主题参数」按当前主题生成；
// appearance.background 是主题背景句柄（setParams / resetParams / subscribe …），见 DESIGN.md §4.1

// 或更细：明暗切换（auto → light → dark）+ 外观弹层
import { configureScheme, mountSchemeToggle } from "@szyyw/design/scheme";
import { configureAppearance, mountAppearancePanel } from "@szyyw/design/appearance";
configureScheme({ persist: "cookie", storageKey: "app_scheme" });
mountSchemeToggle({ labels: { auto: "跟随系统", light: "浅色", dark: "深色" } });
configureAppearance({ persist: "cookie", storageKeys: { theme: "app_theme", palette: "app_palette" } });
mountAppearancePanel({
  field,
  labels: { schemes: { auto: "跟随系统" } },
  dotField: { note: true },                  // 背景参数段 / 版本行；true = 内置「仅保存在本浏览器」
  onChange: (a, changed) => savePrefs(a)
});

// 应用切换器（列表来自门户 /api/apps）与账户菜单
import { mountAppSwitcher, mountAccountMenu } from "@szyyw/design/switcher";  // 账户菜单也可从 "@szyyw/design/account" 引入
mountAppSwitcher({ portal: "https://szyyw.xyz" });
mountAccountMenu({ portal: "https://szyyw.xyz", onChange: (d) => {} });     // 登录成功后自动 reload

// 语言切换按钮
import { mountLocaleToggle } from "@szyyw/design/locale-toggle";
```

`mountAppearancePanel` 与旧的 `mountDotFieldSettings`（`./settings`，只有背景参数，底部带版本检测与「复制升级命令」，接 `update.onUpdate` 可做服务端一键更新）二选一：同一枚按钮、同一个 order、同一份存储。切换器与账户菜单都收 `locale` 和 `labels`，handle 有 `setLocale()`。

### SSR 首屏不闪

`appearance-data` 零 DOM，可在 server component 里 import：

```ts
import { readAppearanceFromCookies, appearanceAttrs, themeColorFor } from "@szyyw/design/appearance-data";
const a = readAppearanceFromCookies((n) => cookies().get(n)?.value, appearanceCookieNames("app_"));  // theme / palette / scheme / cursor
// <html {...appearanceAttrs(a)} suppressHydrationWarning>；theme-color = themeColorFor(a.palette, a.scheme)（auto 时返回 { dark, light }）
// 存储键名：appearanceCookieNames("app_") → { theme, palette, scheme, cursor, themeSet }
// a.theme 为 "random" 时只写 data-theme-mode="random"、不写 data-theme（服务端不知道客户端抽到哪个；背景由 JS 挂，配色与明暗照常铺）
```

静态页首屏片段（`<head>` 里、样式表之前；`app:` 换成自己的 `cookiePrefix`）：

```html
<script>
  (function () {
    var d = document.documentElement;
    try {
      var t = localStorage.getItem("app:theme"), m = localStorage.getItem("app:theme_set"),
          p = localStorage.getItem("app:palette"), s = localStorage.getItem("app:scheme"),
          c = localStorage.getItem("app:cursor");
      if (t === "random" || (!m && (!t || t === "nebula"))) d.setAttribute("data-theme-mode", "random");
      else if (t) d.setAttribute("data-theme", t);
      if (p && p !== "default") d.setAttribute("data-palette", p);
      if (s === "auto" || s === "dark" || s === "light") d.setAttribute("data-scheme", s);
      if (c && c !== "default") d.setAttribute("data-cursor", c);
    } catch (e) {}
  })();
</script>
```

旧片段（只读 theme / palette / scheme，或不认随机）仍可用：主题选择、迁移与已移除的配色都由 `configureAppearance` 再校正一遍，
首屏不闪错色（配色 / 明暗与主题无关）。细节见 DESIGN.md §2.1。

### 主题与明暗

```html
<html data-theme="particles" data-theme-mode="random" data-scheme="auto">
```

- 主题选择缺省 **随机**（v0.21.0）：存储里存 `random`，每个时间段（缺省 1 天，按本地日期）从全部主题里抽一个，同一时间段内所有页面 / 标签页一致，
  换段时避开上一次的主题；此时 `data-theme-mode="random"`，`data-theme` 是实际抽到的主题。显式选了某个主题时没有 `data-theme-mode`
- `data-theme`：实际挂的背景主题，`nebula` | `cursor-grid` | `gradient-waves` | `side-rays` | `pixel-blast` | `particles`；只加载当前主题
- `data-palette`：配色，目前只有缺省蓝灰（不写属性；id 为 `default`，v0.26.1 前为青紫）；v0.21.0 移除 `aurora`，只剩一种配色时外观弹层不显示配色栏
- `data-scheme`：`dark`（缺省）| `light` | `auto`（跟随系统，靠 `color-scheme` + `light-dark()`，无需 JS）
- `data-cursor`：鼠标效果，缺省不写（系统指针）| `target`（Target Cursor，仅精确指针设备）

### 交互组件与控件

```js
import { toast } from "@szyyw/design/toast";
toast("已保存", { tone: "ok", title: "完成", action: { label: "撤销", onClick: undo } });   // 下滑或 Esc 关闭

import { enhanceSwitches } from "@szyyw/design/switch";            // <input type="checkbox" class="switch"> 可拖动
import { enhanceSelects } from "@szyyw/design/glide-select";       // <select class="field" data-glide>
import { enhanceStatusMarks } from "@szyyw/design/status-mark";    // <span class="status-mark" data-status="running">
import { mountLatticeLoader } from "@szyyw/design/lattice-loader";
enhanceSwitches(); enhanceSelects(); enhanceStatusMarks();
const loader = mountLatticeLoader(el, { label: "处理中" });  loader.set({ status: "done" });
```

`.switch` 不挂 JS 也有 Squish 动效；Gradual Blur、Branched Menu、Target Cursor 的用法见 DESIGN.md §16，手测页在 `demo/`。

### 图标（Lucide）

```js
import { icon, iconSvg, enhanceIcons } from "@szyyw/design/icons";
btn.append(icon("x"));                 // 元素
el.innerHTML = iconSvg("copy");        // 字符串
```

```html
<button class="btn-icon" aria-label="复制"><i data-icon="copy"></i></button>  <!-- enhanceIcons() 替换成 svg -->
```

73 枚 Lucide 图标（ISC），1em、跟随文字颜色；放进 `.btn-icon` / `.close-x` / `.field-clear` / `.btn` 等按钮时尺寸自动适配。名字与用法见 DESIGN.md §16.2，全列表见 `demo/icons.html`。

### 看图轮播（Depth Carousel）

应用里点开照片时，在 `.overlay` + `.sheet.wide`（无标题头）里用它看图，不跳全屏查看器或新标签页。卡片尺寸 `"auto"` 时跟容器走，容器要给确定高度：

```html
<div class="overlay">
  <div class="sheet wide" role="dialog" aria-modal="true" aria-label="查看照片">
    <div class="sheet-head"><button class="close-x" type="button" aria-label="关闭"></button></div>
    <div class="sheet-body"><div id="viewer" style="--dc-height: min(68dvh, 580px)"></div><span class="num"></span> <a class="orig" target="_blank">原图</a></div>
  </div>
</div>
```

```js
import { mountDepthCarousel } from "@szyyw/design/depth-carousel";
const dc = mountDepthCarousel(viewerEl, {
  items: photos.map((p) => ({ image: p.url, alt: p.name })), start: 2,
  cardWidth: "auto", cardHeight: "auto", aspect: 3 / 4,
  onChange: (i) => { num.textContent = `${i + 1} / ${photos.length}`; orig.href = photos[i].url; },
});
// 关闭弹层时 dc.destroy()；配 mountOverlay 处理 Esc / 点遮罩
```

上游参数全保留（cardWidth 300 / cardHeight 380 / radius / tint / depth / spread / tilt / tiltDirection / perspective / visibleCards / falloff / blur /
duration / ease / autoplay / autoplayDelay / loop / controls / indicators），零依赖；选项与行为见 DESIGN.md §16，手测页 `demo/depth-carousel.html`。

### 吸顶标题

长页面的标题行与分块小标题吸顶（小标题叠在标题行下方，滚到哪块显示哪块），吸住时下沿挂 Gradual Blur。纯 CSS 就能吸顶，JS 可选：

```html
<div class="page-head sticky"><a class="back-link" href="…">← 返回</a><h1 class="page-title">标题</h1><button class="btn btn-small">设置</button></div>
<section><div class="section-head sticky"><h2 class="section-name">流水明细</h2></div>…</section>
```

```js
import { mountStickyHeads } from "@szyyw/design/sticky-heads";
mountStickyHeads({ offset: ".my-topbar" });   // 外壳里挂一次：实测高度、吸住状态、模糊带；offset = 应用自己的 sticky 顶栏（可省）
```

每块要包一层容器、小标题是第一个子元素；旋钮 `--sticky-top` / `--sticky-page-h` / `--sticky-clear` 与层级见 DESIGN.md §13.2，手测页 `demo/sticky-heads.html`。

### 标签页与分段控件

所有标签页 / 分段切换都用包里的两个类，选中态由应用自己改（类名或 aria 属性）：

```html
<div class="tabs" role="tablist">
  <button class="tab" role="tab" aria-selected="true"><svg …/>Preview</button>
  <button class="tab" role="tab" aria-selected="false">Code</button>
</div>
<div class="seg"><button aria-pressed="true">日</button><button aria-pressed="false">周</button></div>
```

纯 CSS 已是完整外观；挂了 `mountChrome` 就自动有滑动滑块。不用 `mountChrome` 的页面：

```js
import { enhanceTabs } from "@szyyw/design/tabs";
enhanceTabs();   // 跟进之后插入的标签条与选中态变化；返回 { refresh, destroy }
```

修饰类 `.compact`（紧凑）、`.tabs.scroll`（横滚）；不要覆写它们的尺寸与底色，细则见 DESIGN.md §12.1，手测页 `demo/tabs.html`。

### 通用组件（v0.29.0）

列表行、折叠区块、二次确认、状态点与徽标、胶囊语义、进度条扩展、搜索与筛选条、登录卡外壳，细则见 DESIGN.md §16.3，手测页 `demo/components-v029.html`。

```html
<div class="list divided">
  <a class="list-row" href="…"><span class="row-lead"><span class="avatar">AC</span></span>
    <span class="row-main"><span class="row-title">名字</span><span class="row-sub">邮箱</span></span>
    <span class="row-end"><span class="pill ok">admin</span><span class="row-chevron"></span></span></a>
</div>
<details class="disclosure"><summary>高级选项<span class="summary-meta">3 项</span></summary><div class="disclosure-body">…</div></details>
<div class="filter-bar">
  <div class="field-wrap search"><input type="search" class="field small" placeholder="搜索"></div>
  <div class="chip-row scroll"><button class="chip" aria-pressed="true">全部<span class="count">12</span></button></div>
</div>
<span class="dot-label"><span class="dot ok pulse"></span>运行中</span>
```

```js
import { armConfirm, confirm } from "@szyyw/design/confirm";
armConfirm(deleteBtn, { onConfirm: () => remove(id) });          // 第一次点变红「再点一次确认」，再点执行
if (await confirm({ title: "删除项目？", danger: true, confirmLabel: "删除" })) …
const name = await confirm({ title: "重命名", input: { value: old, required: true } });   // string | null
```

### 通用组件（v0.30.0）

步骤条、时间线、表格增强（排序 / 选中 / 状态行 / 冻结首列 / 窄屏卡片化）、缩略图条与网格、选项卡、统计数字、键值列表复制、底部操作条、空状态，细则见 DESIGN.md §16.4，手测页 `demo/components-v030.html`。

```html
<ol class="steps"><li class="step done"><span class="step-marker"></span><span class="step-body"><span class="step-title">提交</span></span></li>
  <li class="step current" aria-current="step"><span class="step-marker"></span><span class="step-body"><span class="step-title">审核</span></span></li></ol>
<ol class="timeline"><li class="timeline-item"><span class="dot ok"></span><div class="timeline-main">
  <div class="timeline-head"><span class="timeline-title">已投递</span><time class="timeline-time">11-08 14:20</time></div></div></li></ol>
<div class="glass stat err"><div class="stat-label">失败</div><div class="stat-value">3<span class="stat-unit">件</span></div></div>
<dd class="copyable"><span>ABC-123</span><button class="btn-icon xs" data-copy aria-label="复制"></button></dd>
<div class="action-bar"><div class="action-bar-text">已选 <b>3</b> 项</div><div class="action-bar-actions"><button class="btn">提交</button></div></div>
```

```js
import { enhanceSortTable } from "@szyyw/design/table";
import { enhanceCopyButtons } from "@szyyw/design/copy";
enhanceSortTable(table, { onSort: ({ index, direction }) => … });   // th[aria-sort] > button.th-sort
enhanceCopyButtons();                                                // [data-copy] 按钮
```

### 原图查看器（v0.31.0）

缩略图点开看原图：放大（双击 / 双指 / 滚轮 / 1:1）、平移、跟手翻页、缩略图带，手机上是可下拉关闭的大半屏卡片。细则见 DESIGN.md §16.5，手测页 `demo/lightbox.html`。

```html
<ul class="thumb-strip"><li><button type="button" class="thumb-tile" aria-label="查看照片" data-lightbox-src="/p/1.jpg" data-lightbox-w="4032" data-lightbox-h="3024"><img src="/p/1-360.jpg" alt=""></button></li></ul>
<div class="thumb-strip-empty">还没有照片</div>   <!-- 没有图时的同高占位 -->
```

```js
import { enhanceLightbox, openLightbox } from "@szyyw/design/lightbox";
enhanceLightbox();                                              // [data-lightbox-src] 磁贴
openLightbox({ items: [{ src, thumb, width, height }], start: 0, onClose });
```

### 主屏 Web App（v0.32.0）

每个应用都要能「添加到主屏幕」当独立 App 用：head 片段（`viewport-fit=cover`、manifest、`apple-mobile-web-app-*`、明暗两条 theme-color）、manifest 模板与两条禁令见 DESIGN.md §16.6，手测页 `demo/webapp.html`。
贴底元素用 `var(--safe-bottom)`；主屏打开时 `mountChrome` 自动在外观弹层里加「刷新页面」。

```html
<html data-version="1.4.2"> … <body class="app-screen"><div class="app-frame app-fill">…</div></body>
```

```js
import { fitViewport, autoUpdate } from "@szyyw/design/webapp";
fitViewport();                                                   // 整屏页面：--app-h 跟随可见视口，键盘弹起时 html.kb-open
autoUpdate({ current: document.documentElement.dataset.version, check: () => fetchVersion() });
```

### 底部标签栏 · 期间切换器 · 列表行状态（v0.34.0）

手机一级导航、按月 / 按年翻看、待办列表的行状态，纯 CSS。细则见 DESIGN.md §16.7，手测页 `demo/components-v034.html`。
底部标签栏只在 ≤767px 或触屏主屏 App 里显示，显示时顶部 `.tabbar-hide` 隐藏、toast 与 `.action-bar` 自动让开（`--tabbar-space`）。

```html
<nav class="tabs tabbar-hide">…</nav>   <!-- 顶部一级导航，标签栏显示时隐藏 -->
<nav class="app-tabbar" aria-label="主导航">
  <a class="app-tab" href="/" aria-current="page"><i data-icon="house"></i><span class="app-tab-label">首页</span></a>
  <a class="app-tab" href="/todo"><i data-icon="bell"></i><span class="app-tab-label">待办</span><span class="badge">3</span></a>
</nav>
<nav class="period-nav" aria-label="月份">
  <a class="period-prev" href="?m=2026-10" aria-label="上一月"></a>
  <span class="period-current">2026 年 11 月</span>
  <a class="period-next" role="link" aria-disabled="true" aria-label="下一月（已是最新）"></a>   <!-- 端点：不写 href -->
</nav>
<div class="list divided"><a class="list-row warn" href="…">…</a></div>
```

### 侧栏 · 主数字 · 筛选胶囊 · 弹层二级页 · 菜单图标 · 柱状图（v0.35.0）

桌面侧栏 `.app-sidebar`（与底部标签栏互补显示，≥768px）、`.tabbar-only`、主数字块 `.stat.hero`、可删的筛选胶囊 `.chip.removable`、
弹层返回键 `.sheet-back` 与子页过渡 `.sheet-page`、菜单项图标与静态菜单列表 `.menu-list`，以及可点读数的柱状图 `./chart`。细则见 DESIGN.md §16.8，手测页 `demo/components-v035.html`。

```html
<nav class="app-sidebar" aria-label="主导航">
  <div class="app-brand"><span class="app-title">记账</span></div>
  <a class="app-side-item" href="/" aria-current="page"><i data-icon="house"></i><span class="app-side-label-text">首页</span></a>
  <div class="app-side-foot"><a class="app-side-item" href="/settings"><i data-icon="settings"></i><span class="app-side-label-text">设置</span></a></div>
</nav>
<div class="glass stat hero"><div class="stat-label">这期还能花</div><div class="stat-value">¥48,000</div></div>
<button type="button" class="chip removable" aria-label="移除筛选：餐饮">餐饮</button>
```

```js
import { mountColumnChart } from "@szyyw/design/chart";
mountColumnChart(el, { categories, series: [{ name: "支出", values, tone: "exp" }], format: (v) => `¥${v.toLocaleString()}`, onSelect: (i) => {} });
```

### 刻度与交互状态（v0.28.0）

`tokens.css` 带一套明暗无关的刻度：字号 `--fs-*`、行高 `--lh-*`、圆角 `--r-*`、控件高度 `--h-sm/md/lg`（28 / 36 / 44）、间距 `--sp-1…6`、
焦点环 `--focus-ring`、时长 `--dur-*`、模糊 `--blur-*`。包内组件全部按它统一（同档控件等高、同一圈焦点环、同一套 hover / 禁用 / 选中 / 校验失败 / 危险态），
应用自写样式也用这些 token，不写死 px。规则见 DESIGN.md §3.1，手测页 `demo/foundations.html`。

```html
<input class="field" aria-invalid="true"><p class="field-msg err">请输入邮箱</p>
<button class="close-x" aria-label="关闭"></button>   <!-- 留空自动画关闭图标 -->
```

### 表单排版

一个字段用 `.form-row`（label + 控件），输入框 + 按钮同一行用 `.field-row`（可与 `.form-row` 叠加），纵向一串用 `.stack`。哪些类是公开 API、哪些是组件内部实现不要借用，见 DESIGN.md §10–§11，手测页 `demo/forms.html`。

```html
<div class="form-row field-row">
  <input class="field" placeholder="新用户名">
  <button class="btn btn-small">新增</button>
</div>
```

## 接口说明

| 导出路径 | 内容 |
|---|---|
| `./tokens.css` · `./components.css` · `./corner.css` | 样式 |
| `./chrome` | `mountChrome` |
| `./appearance` | `mountAppearance`、`configureAppearance`、`mountAppearancePanel`、`openAppearancePanel`、`getAppearance` / `setAppearance` / `onAppearanceChange`、`configureCursorEffect`、`mountCursorEffect`、`getCursorEffectStatus` |
| `./appearance-data` | `THEMES`、`PALETTES`、`SCHEMES`、`CURSORS`、`DEFAULT_APPEARANCE`、`APPEARANCE_COOKIES`、`appearanceCookieNames`、`normalizeAppearance`、`readAppearanceFromCookies`、`appearanceAttrs`、`themeColorFor`（零 DOM） |
| `./appearance-text` · `./chrome-text` | 内置文案（`appearanceText`、`chromeText`、`chromeLocale`、`roleLabel`） |
| `./scheme` | `configureScheme`、`mountSchemeToggle`、`getScheme` / `setScheme` / `cycleScheme` / `onSchemeChange`、`refreshThemeColor`、`destroyScheme` |
| `./dotfield` | `mountDotField`、`attachSpot`、`resolveTokenColor`、`DEFAULTS` |
| `./theme-background` | `mountThemeBackground`、`createThemeContext`、`tokenColor`、`parseCssColor`、`themeDefaults`、`sanitizeThemeParams`、`readThemeParams` |
| `./themes` · `./themes/<id>` | 注册表 `THEME_REGISTRY`、`themeEntry`、`loadTheme`、`pickLabel`；各主题模块 `meta` / `mount`（`themes/_gl.js` 为 WebGL 主题共用的内部模块） |
| `./target-cursor` | `mountTargetCursor`、`DEFAULTS` |
| `./settings` | `restoreDotFieldSettings`、`mountDotFieldSettings`、`checkDesignUpdate` |
| `./corner` | `CORNER_ORDER`、`mountCornerTool`、`createCornerButton`、`claimCornerPanel`、`cornerRail`、`syncCornerRail` |
| `./switcher` | `mountAppSwitcher`、`SWITCHER_ORDER`；转导出 `mountAccountMenu`、`ACCOUNT_ORDER` |
| `./account` | `mountAccountMenu`、`ACCOUNT_ORDER` |
| `./locale-toggle` | `mountLocaleToggle` |
| `./toast` | `toast`、`clearToasts`（Swipe Toast） |
| `./switch` | `enhanceSwitches` |
| `./glide-select` | `enhanceSelect`、`enhanceSelects` |
| `./status-mark` | `mountStatusMark`、`enhanceStatusMarks` |
| `./lattice-loader` | `mountLatticeLoader` |
| `./gradual-blur` | `mountGradualBlur`、`enhanceGradualBlur`、`DEFAULTS`、`PRESETS`、`CURVE_FUNCTIONS` |
| `./sticky-heads` | `mountStickyHeads`、`STICKY_HEAD_SELECTOR`、`BLUR_DEFAULTS`（吸顶标题 `.page-head.sticky` / `.section-head.sticky` 的可选增强，DESIGN.md §13.2） |
| `./branched-menu` | `mountBranchedMenu`、`ICONS`、`DEFAULTS` |
| `./menu` | `attachMenu` |
| `./techtext` | `enhanceTechText`、`mountTechText`、`runningCount`、`DEFAULTS` |
| `./overlay` | `mountOverlay`（遮罩点击 / Esc 关闭 + body 滚动锁引用计数；v0.31.0 起 `dragClose` 底部抽屉下拉关闭 + `.sheet-grabber` 抓手，DESIGN.md §15） |
| `./depth-carousel` | `mountDepthCarousel`、`DEFAULTS`、`resolveEase`、`cubicBezier`（纵深轮播 / 弹层看图，DESIGN.md §16） |
| `./confirm` | `armConfirm`、`confirm`、`CONFIRM_TEXTS`（按钮二次确认 / 确认对话框，v0.30.0 起 `confirm({ ack })` 勾选确认，DESIGN.md §16.3–§16.4） |
| `./disclosure` | `mountDisclosure`、`enhanceDisclosures`（按钮式折叠区块，DESIGN.md §16.3） |
| `./copy` | `copyText`、`mountCopy`、`enhanceCopyButtons`、`COPY_TEXTS`（一键复制，DESIGN.md §16.4） |
| `./table` | `enhanceSortTable`（可排序表头，DESIGN.md §16.4） |
| `./lightbox` | `openLightbox`、`enhanceLightbox`、`LIGHTBOX_TEXTS`（原图查看器：渐进加载、放大平移、跟手翻页、缩略图带、手机下拉关闭，DESIGN.md §16.5） |
| `./webapp` | `isStandalone`、`fitViewport`、`autoUpdate`、`defaultIsBusy`、`focusInput`（主屏 Web App：整屏跟随可见视口、新版本自动刷新、触屏不平白弹键盘，DESIGN.md §16.6） |
| `./chart` | `mountColumnChart`、`niceScale`（可点读数的柱状图：分组 / 堆叠 + 折线，点一列先显示读数，DESIGN.md §16.8） |
| `./icons` | `icon`、`iconSvg`、`enhanceIcons`、`hasIcon`、`ICON_NAMES`、`LUCIDE_VERSION`（Lucide 线性图标，DESIGN.md §16.2） |
| `./version` | `VERSION`、`REPO` |

每个 JS 模块都有同名 `.d.ts`，选项与返回值以其为准。

切换器与账户菜单依赖门户提供：

- `GET /api/apps`：当前账号能进的站点列表
- `GET /api/me`：200 `{ id, user, role }` / 401
- `POST /api/logout`
- `/login?popup=1`：登录成功后对 `window.opener` 发 `{ type: "szyyw-portal:login", ... }`（只接受门户源的消息）
- `/?account=1`：打开账户抽屉
- 跨源接口回 `Access-Control-Allow-Origin: <origin>` + `Access-Control-Allow-Credentials: true`

## 开发

```bash
python3 -m http.server 8080        # 仓库根目录；手测页在 /demo/*.html
node scripts/check-tokens.mjs      # tokens.css 配色块与 PALETTES 一致；THEMES 与主题注册表一致
node scripts/build-corner-css.mjs  # 由 components.css 的 @corner 段与公开类重新生成 corner.css；--check 只检查
```

- 改 `tokens.css` 的配色块（`:root` 或 `:root[data-palette=…]`）要同步 `appearance-data.js` 的 `PALETTES` 与 `appearance-text.js` 的 `palettes` 并跑 `check-tokens`。
- 改 `components.css` 的 `@corner:begin` … `@corner:end` 段或弹层用到的公开类后重新生成 `corner.css`。
- 新增运行时文件要同时加进 `package.json` 的 `files`（`exports` 按需）与 `sync.sh` 的 `FILES`；`appearance.js` 静态依赖 `theme-background.js`、`themes/index.js`、`themes/nebula.js`。
- 主题手测页 `demo/themes.html`（`?cursorStub=1` 用页内桩代替 target-cursor.js）、`demo/themes-webgl.html`。
- 发版：`package.json` 与 `version.js` 的版本号同步改（版本检测读后者），再打 `vX.Y.Z` tag。变更记录见 [CHANGELOG.md](CHANGELOG.md)。

## 许可

MIT，见 [LICENSE](LICENSE)。部分模块移植自 React Bits（MIT + Commons Clause），出处与许可见 DESIGN.md §17。
