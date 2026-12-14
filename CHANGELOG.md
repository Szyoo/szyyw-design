# Changelog

## v0.35.4 — 2026-12-15

**修复**
- `.bar-fill` 写成 `<span>` 时宽高不生效，进度条里看不到填色：`.bar-fill` 固定 `display: block`。
- `.stat-grid` 里放了 `.stat.hero` 时，同一网格里其余的格只占一部分宽：auto-fit 网格有跨满整行的项时空轨道不会折叠。
  有主数字块的 `.stat-grid` 改为换行 flex——主数字块独占一行，其余格按 `--stat-min`（缺省 150px）起步平分剩余宽度。没有主数字块的 `.stat-grid` 不变。

## v0.35.3 — 2026-12-15

**修复**
- `.callout` 与 `.row` / `.spread` / `.stack` 同写时排版不生效：`.callout` 的 `display: block` 写在布局工具类之后、同特异度，覆盖了它们的 `display: flex`，按钮换到下一行、`gap` 无效。`.callout` 的 `display` 改用 `:where()` 声明（0 特异度），单写时仍是块级。

## v0.35.2 — 2026-12-15

**可见变化**
- 卡片底 `--glass-bg` 加厚：浅色 `rgba(255,255,255,.6)` → `.86`，暗色 `rgba(24,33,56,.62)` → `.88`。动态背景主题（网格、粒子、侧光等）上，`.glass` 卡片、工具位按钮与面板、`.stat` 主数字块里的小字原来会被背景纹理干扰，现在压得住；`backdrop-filter` 模糊不变，仍透出一点背景。应用无需改代码。

## v0.35.1 — 2026-12-14

**修复**
- `dl.kv.end` 用 `<div>` 包住 `dt + dd` 的写法（DESIGN.md 已声明支持）时，值列的右对齐、等宽数字、`.stat` 里的加粗与 `.copyable` 靠右都不生效：选择器只认 `dl` 的直接子 `dd`。现在两种写法一致。

## v0.35.0 — 2026-12-14

**侧栏 · 主数字 · 筛选胶囊 · 弹层二级页 · 菜单图标 · 柱状图**（DESIGN.md §16.8，手测页 `demo/components-v035.html`）：记账类应用重做导航与首页时缺的几件，其他应用同样用得上。除新模块 `./chart` 外都是 CSS；纯新增，例外见「可见变化」。

**新增**
- 侧栏导航 `.app-sidebar`（`.app-brand` + `.app-side-item` + 可选 `.app-side-label` 组标题 + `.app-side-foot` 沉底；项内图标 18px + `.app-side-label-text` + 可选 `.badge`，当前项 `aria-current="page"`）：
  `.app-tabbar` 的桌面对应件，显示与它互补——标签栏正显示时（≤767px，或触屏主屏 App）侧栏隐藏，其余 ≥768px 显示，中间没有空档；不要求 JS。fixed 贴左、宽 `--sidebar-w` + 左侧安全区、层级 30。
- CSS 变量 `--sidebar-space`（包写，可读）：侧栏显示时为侧栏实宽。页面里有 `.app-sidebar` 时 `.app-frame` 左内距、toast、fixed 的 `.action-bar` 自动让开（后两者在内容区里居中），`.app-main` 的左内距不再叠加左侧安全区。
- `.tabbar-only`：与 `.tabbar-hide` 互补，只在有底部标签栏且它正显示时出现（保持元素原有的 display）。可放在 `createCornerButton({ className: "tabbar-only" })` 的工具位按钮上，手机上的全局「⋯」菜单就不会在桌面侧栏旁重复出现。
- 主数字块 `.stat.hero`：数字手机约 32px、≥900px 约 39px，标签 / 脚注 13px；语义 `.ok/.warn/.err/.info` 沿用 `.stat`（超支整块变红）；`.stat-grid` 里占满整行。
- 可删的筛选胶囊 `.chip.removable`：整颗就是「移除」按钮，着色族 + 行尾 x；触屏点按区扩到 40。
- 弹层内二级页：返回键 `.sheet-back`（32 方块，留空画 chevron-left，写文字变成 chevron + 文字，`.sheet-head` / `.drawer-head` 通用；有它时标题吃掉剩余宽度、单行省略）；
  子页容器 `.sheet-page` + `data-enter="forward" | "back"`（±16px 位移 + 淡入，终帧不残留 transform，reduced-motion 下无动画）。子页状态由应用管理，DESIGN.md §8 记了 Esc / 焦点 / 页脚三条约定。
- 菜单：`.menu-item > .icon` 定为 16px、`--text-dim`（`.danger` / `.armed` 跟随文字色）；`.menu-item[aria-current]` 用着色族；静态菜单列表 `.menu-list`（不带定位，放进 `.corner-panel` 时内距 8，也可放在抽屉、弹层、卡内）。
- 新模块 `./chart`：`mountColumnChart(el, { categories, series, stacked, line, format, formatAxis, selected, onSelect, actions, height, label, hint, locale, labels })` → `{ selected, actionsSlot, update, select, destroy }`，另导出 `niceScale`。
  分组 / 堆叠柱 + 可选折线，配色走 `--chart-1…6` 与 `--inc` / `--exp`；点一列只选中、下方读数卡显示数值与应用给的操作（如「看这个周期」），不会点一下就跳走；
  精确指针悬停预览；每列点按区不窄于 `--h-touch`，放不下时横向滚动；键盘 ← → / Home / End / Esc，读屏每列一句、选中变化 `aria-live` 播报；入场柱子从零线长出。公开类 `.chart` `.chart-readout` `.chart-readout-actions`。
- 图标 23 枚（共 113 枚）：`list` `receipt` `wallet` `inbox` `chart-column` `chart-line` `heart` `calendar-check` `archive` `archive-restore` `banknote` `split` `undo-2` `hand-coins` `tag` `list-checks`
  `credit-card` `landmark` `key-round` `smartphone` `unlink` `history` `file-up`；旧名 `bar-chart-3` / `line-chart` 也认。

**应用侧怎么迁**
- 自写的桌面侧栏（`.sidebar` / `.side-item` 一类，常见断点 ≥900px，768–899px 之间没有导航）→ `.app-sidebar`，同一页放 `.app-tabbar`；主体的 `margin-left: var(--sidebar-w)` 删掉。
- 手机顶栏里「只在手机上出现」的全局菜单按钮 → 工具位按钮加 `.tabbar-only`，弹层用 `.corner-panel.menu-list`。
- `.stat-value.stat-hero` → `.stat.hero`；`.stat-value.stat-sm` → `.stat.compact`。
- 胶囊里再套一个 × 按钮的已选条件 → `.chip.removable`。
- 弹层里「⋯ → 另开一个弹层」→ 同一弹层里的子页 + `.sheet-back`。
- 手写的 SVG 柱状图 → `mountColumnChart`，跳转放进 `actions`。
- 导航里的 emoji → 新图标。

**可见变化**
- 已在 `.menu-item` 上写了 `aria-current` 的，会出现着色族底与 accent 字（`.period-nav` 下拉的当前项不变）。
- `.menu-item` 里的 `.icon` 从 1em（14px）变为 16px、`--text-dim`。
- 其余没有可见变化：没有 `.app-sidebar` 的页面 `--sidebar-space` 不生效，`.app-frame`、toast、`.action-bar` 位置不变。

## v0.34.1 — 2026-12-14

**新增**
- `.app-title.one-line`（DESIGN.md §7「标题字样」）：≤767px 时标题缩到 `--fs-xl`（22px）、不换行，宽屏不变。右上工具位按钮多时，28px 的标题在手机上会被挤成两行、页头高一截，加这个类可保持一行。

**可见变化**
- 无。只有加了 `.one-line` 的标题会变。

## v0.34.0 — 2026-12-14

**导航与状态**（DESIGN.md §16.7，手测页 `demo/components-v034.html`）：手机一级导航、按月 / 按年翻看、待办列表的状态，收进包里。纯 CSS；除一条修复外都是新增。

**新增**
- 底部标签栏 `.app-tabbar > .app-tab`（图标 + `.app-tab-label` + 可选 `.badge` / `.badge-dot`，当前项 `aria-current="page"`）：只在 ≤767px 或触屏的主屏 App（standalone）里显示，
  fixed 贴底、垫 `--safe-bottom`、横屏让开刘海，层级 40；键盘弹起（`html.kb-open`）时收起。顶部一级 `.tabs` 加 `.tabbar-hide`，两者同时写在页面里，标签栏显示时顶部那份自动隐藏。
- CSS 变量 `--tabbar-space`（包写，可读）：标签栏显示时为 `--nav-h`，`.app-frame` 底部内距、toast、`.action-bar`（含 `.sticky`）、`body.app-screen` 的 `.app-frame` 自动让开；应用自己贴底的元素也可以加上它。
- 期间切换器 `.period-nav`（`.period-prev` / `.period-current` / `.period-next`）：‹ 当前 › 三段同框，md 档 36、触屏 40；前后键写 `<a href>`、留空自动画箭头，端点去掉 href、补 `role="link"` 并加 `aria-disabled="true"` 即熄灭；
  中间可以是纯文字、`details` + `.menu` 链接列表（纯 HTML 下拉，当前项 `aria-current="page"`），或 `select.period-select`（挂 Glide Select 后支持分组、键盘选择）。
- 列表行状态色条 `.list-row.ok/.warn/.err/.info/.idle`：与 `tr.ok` 等表格行状态同一写法同一色值（左侧 3px 色条，`.err` 加淡红底），与选中、按下叠用时色条保留。

**修复**
- `.list.gap` 里的选中行悬停时保持选中底与选中描边（原来会换成普通行的悬停描边、选中色消失），与 `.list` 一致。

**应用侧怎么迁**
- 自写的手机底部导航 → `.app-tabbar`；手机上隐藏顶部导航的自写媒体查询 → `.tabbar-hide`。原来为底部导航手调的 `--toast-offset` / `--action-bar-offset` 要删掉，否则会多抬一截。
- 自写的「‹ 上一月 | 当前 | 下一月 ›」链接组、年份 `<select onchange>` → `.period-nav`。
- 待办 / 告警列表里自写的左侧状态条 → `.list-row.warn` 等。

**可见变化**
- 一般没有可见变化：没有 `.app-tabbar` 的页面 `--tabbar-space` 为 0，贴底组件位置不变。
- 已在 `.list-row` 上写了 `.ok` / `.warn` / `.err` / `.info` / `.idle` 类名的，会出现左侧色条（`.err` 加淡红底）。
- `.list.gap` 的选中行悬停：见上方「修复」。

## v0.33.3 — 2026-11-25

**修复**
- `fitViewport()`：键盘开着时横竖屏来回切换，`--app-h` 会停在旋转中途的值，转回竖屏后输入栏跑到很靠上的位置，输入时 iOS 推页面、`fitViewport` 滚回，整屏闪烁。窗口 `resize` / `orientationchange` / `screen.orientation` change 之后改为在下一帧和 150 / 400 / 800ms 各补量一次，取稳定后的值；卸载时一并移除。
- 右上角工具位：主屏 App 冷启动时可能在页面还没有宽度时就量了 `--corner-rail-w`（得 0，全宽顶栏右端的按钮被工具位压住），之后工具位尺寸不变也没有窗口 resize，就一直不重量。现在还观察 `<html>` 的尺寸变化，并在 `pageshow`、回到前台时重量。

## v0.33.2 — 2026-11-17

**修复**
- 撤回 v0.33.1 的做法：主屏 App 里根元素不裁剪会让页面可滚，键盘弹起时 iOS 与 `fitViewport` 来回抢滚动位置，整屏闪烁、输入栏离开键盘。改为只把根元素高度设为大视口（`100lvh`），仍保持 `overflow: hidden`，底部空白照样消失，页面不可滚动。浏览器里打开不受影响。

## v0.33.1 — 2026-11-16

**修复**
- iOS 主屏 App（standalone + `black-translucent`）里 `body.app-screen` 整屏页面底部空出一截（高度等于顶部安全区）：根元素 `overflow: hidden` 时 WebKit 把视口算成「屏高 − 顶部安全区」，`--app-h`、`100dvh`、背景层都短一截并被裁掉。主屏模式下 `body.app-screen` 改为根元素不裁剪、body 至少 `100lvh`，视口恢复整屏；键盘弹起 / 收起时 `--app-h` 照常跟随。浏览器里打开不受影响。

## v0.33.0 — 2026-11-16

**新增**
- 图标 `arrow-right-to-line`、`arrow-right-from-line`（共 90 枚）：移入 / 移出、转入 / 转出。
- `.action-bar.inline`：右侧只有紧凑小控件时，窄屏下不另起一行、按钮不撑满。

**改动**
- `.action-bar.sticky` 在 ≤640px 贴到屏幕最下沿（上圆角、下方直角、安全区垫在内边距里），下面不再露出页面内容。宽屏不变。
- DESIGN.md §10 记一条已知坑：整页只有一个文本框时，Chrome 的 iCloud 密码扩展会把它当用户名并弹出自动填充提示。

**应用侧怎么迁**
- 资金池等处借用 `log-in` / `log-out` 表示「移入 / 移出」的 → `arrow-right-to-line` / `arrow-right-from-line`。
- 贴底状态条右侧只有徽标、图标按钮的 → 加 `.inline`。

**可见变化**
- 窄屏上的 `.action-bar.sticky`：从悬浮改为贴底。

## v0.32.0 — 2026-11-16

**主屏 Web App**（DESIGN.md §16.6，手测页 `demo/webapp.html`）：所有应用都要能「添加到主屏幕」当独立 App 用，通用部分收进包里。

**新增**
- 新模块 `./webapp`：`isStandalone()`；`fitViewport()`（整屏页面跟随 `visualViewport`：`<html>` 上写 `--app-h`，键盘高度 > 120px 时加 `kb-open`，页面被推走时滚回顶部，返回卸载函数）；
  `autoUpdate({ current, check, isBusy, intervalMs, awayMs })`（定时 + 回到前台检查版本，不同且不忙就刷新；后台超过 30 分钟回来不忙直接刷新；忙时在 focusout / 点击 / Esc / dialog 关闭后重试）；
  `defaultIsBusy()`；`focusInput(el, { hadFocus })`（触屏上不平白弹键盘的 focus）。
- 整屏布局 `body.app-screen`（页面不滚、不回弹，`min-height: 0`）与高度工具 `.app-fill`（`var(--app-h, 100dvh)`，`100vh` 兜底）。
- token `--safe-bottom`（`env(safe-area-inset-bottom)`，`html.kb-open` 下为 0）。
- `mountChrome` 新选项 `reload`（缺省 true）：主屏 App（standalone）下外观弹层头部、关闭键左边自动多一枚「刷新页面」（`refresh-cw`），浏览器里不出现；
  `mountAppearance({ reload })` / `mountAppearancePanel({ reload })` 同步新增，文案进 `chromeText().reload`（zh / ja / en）。
- 状态栏遮罩：`.app-frame::before` 固定在顶部，高 = 顶部安全区，底色 `--bg`、下沿渐隐，`pointer-events: none`，z 29（内容层里，低于顶栏 / 工具位 / 弹层 / toast）；`body.app-screen` 不加。

**修复**
- 触屏上关闭 `confirm` / `lightbox` 后不再把焦点还给输入框而弹出键盘；`confirm({ input })` 点「确定」校验失败时，只有输入框原本就有焦点才拉回去。桌面行为不变。

**应用侧怎么迁**
- head 加齐 DESIGN.md §16.6 的片段（`viewport-fit=cover`、`<link rel="manifest">`、`apple-mobile-web-app-capable` / `mobile-web-app-capable`、`black-translucent`、
  `apple-mobile-web-app-title`、明暗两条 `theme-color`、180×180 `apple-touch-icon`），按模板出 manifest 与 192 / 512（+ maskable）图标；`<html data-version>` 写当前版本。
- 应用侧原来的实现（内联 visualViewport 脚本、自写 `--app-h` / `kb-open`、版本检查与 `idle()`、整屏页面的 `html, body { height: 100%; overflow: hidden }`）
  → `fitViewport()`、`autoUpdate({ current, check, isBusy })`、`body.app-screen` + `.app-fill`。`kb-open` 现在在 `<html>` 上，原来写在 body 上的选择器改成 `html.kb-open …`。
  有草稿输入栏的应用给 `autoUpdate` 传自己的 `isBusy`（缺省只看焦点所在的输入框）。
- 自写的 `env(safe-area-inset-bottom)` → `var(--safe-bottom)`；整屏高度别再写 `100vh`（用 `.app-fill` 或 `100dvh`）；自写的触屏回焦逻辑 → `focusInput`。
- 已经自己加了刷新按钮的应用：去掉自己的，或给 `mountChrome({ reload: false })`。

**可见变化**
- 安全区：包里贴底的组件（`.action-bar`、`.drawer` / `.drawer-foot`、`.sheet-foot`、`.lightbox-body`、`.toast-region`）改用 `--safe-bottom`；平时数值不变，
  `fitViewport()` 判定键盘弹起（`html.kb-open`）时底部安全区归零。
- 横屏刘海：`.app-main` 与单用的 `.auth-shell` 左右内距改为 `max(原内距, 安全区 + 8px)`，横屏时刘海 / 灵动岛一侧不再盖住内容。
- `.app-frame` 底部加 `padding-bottom: var(--safe-bottom)`：有 Home 指示条的设备上，文档滚动页面滚到底时最后一块内容不被盖住（整屏 `.app-screen` 不加）。
- 状态栏遮罩：竖屏主屏 App 上滚的内容不再从状态栏底下穿过。
- `body` 与 `.app-frame` 的 `min-height` 由 `100vh` 改为 `100dvh`（`100vh` 兜底）：手机上短页面不再多出一截滚动。
- 以上在没有安全区的环境（桌面、非刘海设备、浏览器里竖屏）都为 0 / 与原来相同，桌面外观不变。

## v0.31.2 — 2026-11-09

**修复**
- `./lightbox`：双指张合后两根手指先后抬起时，剩下那根手指一动，缩放倍数就弹回张合前的值；从 100% 放大后剩下那根手指也拖不动。现在先抬起一根时，以剩下那根手指和当前视图重建手势，不论哪根先抬；张合后的单指拖动只平移，不触发翻页或下拉关闭。

**手测页**
- `demo/app-main.html` 加了排查手机滚动闪烁的对照开关：`?nobd=1` 去掉全部毛玻璃，`?nolayer=1` 去掉背景层的合成层提升，`?fps=<n>` 设主题帧率，`?diag=1` 显示画布重设次数和掉帧次数。

**可见变化**
- 无。

## v0.31.1 — 2026-11-09

**修复**
- 手机上滚动时背景闪烁：`.bg-layer` 高度改为按大视口固定（`height: 100lvh`，旧浏览器回退 `100vh`），地址栏 / 工具栏收放时背景层尺寸不再变化，画布不重建，侧光等按画布高度定位的光线也不再跳动。
- WebGL 主题（侧光、渐变波纹、像素爆破）画布尺寸变化时，在同一个回调里同步补画一帧，不再等下一帧——改 `canvas.width/height` 会清空绘图缓冲，之前会合成出一帧空白。canvas 2D 主题（粒子、光标网格）原本就在 resize 里同步重画，无需改。

**可见变化**
- 无（桌面端 `100lvh` 等于视口高）。

## v0.31.0 — 2026-11-09

**新增**
- 底部抽屉下拉关闭：`mountOverlay(overlay, { dragClose: true })` + 抓手 `.sheet-grabber`（DESIGN.md §15）。≤899px 时从上沿（抓手 + `.sheet-head`）往下拖，卡片跟手、遮罩变淡，
  松手按距离（卡片高 30%，最多 200px）或速度决定关闭还是弹回；宽屏不生效、抓手隐藏。handle 新增 `dragBy(dy)` / `release(dy, velocity?)`，给组件把自己区域里的下滑接进来。
  `dragClose: { sheet?, handle? }` 可改卡片与拖动区。
- 原图查看器 `./lightbox`（DESIGN.md §16.5，手测页 `demo/lightbox.html`）：`openLightbox({ items, start, locale, labels, onClose, returnFocus }) → { close(), go(i), destroy() }`、
  声明式 `enhanceLightbox(root?)`（`.thumb-strip` 里带 `data-lightbox-src` 的 `.thumb-tile`，可选 `data-lightbox-thumb` / `-w` / `-h` / `-group`）、文案 `LIGHTBOX_TEXTS`（zh / ja / en）。
  显示原图并按比例居中；双击 / 双指 / 滚轮 / + − / 1:1 放大，上限 max(5, 1:1)，平移不出边；缩略图模糊占位 + 转圈的渐进加载、失败态与「在新标签打开原图」、相邻预加载；
  左右滑跟手（距离 / 速度判定，首尾阻尼）、← → 与翻页键；一张以上时底部缩略图带；底栏「打开原图」；桌面居中小窗，≤899px 大半屏卡片（抓手 / 头部或图上竖向下滑关闭）；
  键盘只在弹层内处理，切图 aria-live 播报。
- 空缩略图占位 `.thumb-strip-empty`（`.sm` `.lg`）：不可点的虚线框 + 一行小字，与同档 `.thumb-strip` 等高。

**应用侧怎么迁**
- 应用侧原来的看图组件（`.photo-viewer` / `.photo-sheet` / `.photo-stage*` / `.photo-nav` / `.photo-viewer-bar` / `.photo-viewer-sep` / `.photo-zoom-btn` 样式 + 自写手势与 Portal）
  → 删掉，改成 `openLightbox({ items: photos.map((p) => ({ src: 原图, thumb: 缩略图, width, height })), start: i })`，或磁贴写 `data-lightbox-src` 后调一次 `enhanceLightbox()`。
  行为差异：左右滑改为跟手、到首尾不再循环（← → 与翻页键仍循环）；加载中先显示模糊缩略图；多了缩略图带、「打开原图」、失败态与读屏播报；手机上从整屏改为可下拉关闭的大半屏卡片。
- `.thumb-strip .thumb-tile { cursor: zoom-in }` 的局部覆写 → 删掉（带 `data-lightbox-src` 的磁贴包里给放大光标）。
- 自写空占位 `.thumb-empty`（`.sm`）→ `.thumb-strip-empty`（`.sm`），高度相同。

**可见变化**
- 无。不给 `dragClose`、不放 `.sheet-grabber` 的弹层行为与外观都不变；其余全是新增的类与模块。

## v0.30.0 — 2026-11-08

**通用组件第 3 批**（DESIGN.md §16.4，手测页 `demo/components-v030.html`）：各站还在手写的形态收进包里，全部按 §3.1 刻度、与 `.dot` / `.pill` 同一色族。纯新增，旧类保留。

**新增**
- 步骤条 `.steps > .step`（`.step-marker` `.step-body` > `.step-title` `.step-sub` `.step-desc`，`.step-end`）：状态 `.done` / `.current`（`[aria-current=step]`）/ `.err` / `.blocked`，
  标记留空自动画序号 / 勾 / 叉；缺省横向、≤640px 自动纵向，`.vertical` / `.horizontal` / `.scroll` / `.compact`；`.step-body` 可写成 a / button。
- 时间线 `.timeline > .timeline-item`（`.dot` + `.timeline-main` > `.timeline-head`（`.timeline-title` `.timeline-time`）`.timeline-desc`）：`.current` `.muted` `.err`，`.compact`。
- 表格增强：排序按钮 `th[aria-sort] > button.th-sort`（图标随方向）+ 新模块 `./table` 的 `enhanceSortTable`；可点 / 选中行 `tr[tabindex]` / `tr[aria-selected]`；行状态 `tr.ok/.warn/.err/.info/.idle`（左侧色条）；
  `.tbl.compact` `.tbl.numeric` `.tbl.reflow`（≤640px 卡片化，`td[data-label]`）`.col-sticky` `.col-actions` `tr.total` `tr.empty-row` `.table-wrap.bleed`。
- 缩略图条 `.thumb-strip`（`.thumb-tile` 选中 / 加载 / 失败、`.thumb-more`、`.thumb-add`、`.thumb-remove`，`.sm` `.lg` `.wrap`）、可选缩略图网格 `.thumb-grid`（选中带勾）、带配图的选项卡 `.choice-card`（`.choice-group`）。
- 统计数字 `.stat`（`.ok/.warn/.err/.info` 整块语义色、`.compact`）、`.stat-unit` `.stat-foot` `.stat-trend`（`.up/.down/.flat` + 色）；`.stat-grid` 新旋钮 `--stat-min`。
- 键值列表 `dl.kv` 补 `.end`（值靠右）`.compact`、`<div>` 包 dt + dd 的写法；可复制值 `.copyable` + `[data-copy]`，新模块 `./copy`（`copyText` `mountCopy` `enhanceCopyButtons`）。
- 底部操作条 `.action-bar`（`.action-bar-text` `.action-bar-actions`，`.sticky`）：fixed 贴底、安全区、层级 40；显示时自动抬高 toast、给 `.app-main` 末尾留白。
- 列表行 `.list.multiline`（标题副标题换行、顶部对齐）、`.list.dense`（36 高，触屏可点行仍 40）、`.row-lead.lg`（52 大缩略图）；`.avatar.lg`（44）。
- 可点胶囊选中态 `button.pill[aria-pressed=true]`（无色胶囊着色族，语义胶囊加深描边）。
- 空状态补充：`.empty` 里的 `./icons` 图标、`.empty-title` `.empty-desc` `.empty-actions`、`.empty.compact`。
- 终端窗「回到最新」浮钮 `.term-follow`。
- `confirm({ ack })`：勾选确认，勾上前确认键禁用（`.confirm-ack`）；不给 `ack` 时行为不变。
- 图标（lucide-static 1.68.0 重新生成，73 → 88 枚）：`arrow-down-right` `chevrons-up-down` `sparkles` `calculator` `package` `pointer`，
  天气 `cloud` `cloud-sun` `cloud-moon` `cloud-rain` `cloud-drizzle` `cloud-snow` `cloud-lightning` `cloud-fog` `wind`。

**可见变化**
- 无。已有类的外观都不变；`.stat-grid` 的列宽下限改为读 `--stat-min`（缺省仍是 150px）。
- 注意同名：`.tbl tr.empty-row > td`、`.stat-unit`、`.timeline-time` 与个别应用自写的同名类语义相同，包里的规则会叠上去（留白略有差别），迁移时删掉自写即可。

**修复**
- `.kv` 的 `margin: 0` 改为零特异性（`:where(.kv)`），`.u-mt-*` 等工具类不再被盖掉。

**应用侧怎么迁**（逐条前后对照见 DESIGN.md §16.4）
- 自写步骤（`.flow-step` `.guide-step`）→ `.steps`；借 `.msg-list` 画的物流节点、`.timeline-row` → `.timeline`。
- 自写排序箭头 / 数字表 / 状态色条 / 空行 / 操作列 / 类表格网格 → `.th-sort` + `enhanceSortTable`、`.tbl.numeric`、`tr.err`、`tr.empty-row`、`.col-actions`、`.tbl.reflow`。
- 照片格、附件盘、候选图、配图单选卡 → `.thumb-strip` / `.thumb-grid` / `.choice-card`；`.stat-card.alert` → `.stat.err`，`.stat-detail` → `.stat > .kv.end`。
- 自写复制按钮 → `[data-copy]` + `enhanceCopyButtons`；`.ship-bar` / `.pol-bar` → `.action-bar`；`.pill.picked` → `aria-pressed="true"`；emoji 空状态 → `.empty` + 图标。
- 新增运行时文件 `copy.js` `table.js`：用 `sync.sh` 同步的应用重新同步即可（已在清单里）。

## v0.29.0 — 2026-11-08

**通用组件**（DESIGN.md §16.3，手测页 `demo/components-v029.html`）：多个站点各自手写的形态收进包里，全部按 §3.1 刻度。纯新增，旧类保留。

**新增**
- 列表行 `.list > .list-row`（`.row-lead` / `.row-main` > `.row-title` `.row-sub` / `.row-end` / `.row-chevron`）：容器 `.list` / `.divided` / `.gap` / `.bleed`，缺省 52 高（新 token `--h-item`）、`.compact` 44；
  可点行悬停 / 焦点 / 按下，选中着色族，禁用 .45，窄屏标题省略、行尾不被挤没；头像 `.avatar`（`.sm`）。
- 折叠区块 `.disclosure`：原生 `<details>` 或 `button.disclosure-summary[aria-expanded]` + `.disclosure-body`；chevron 随展开旋转（`.lead-chevron` 左置），`.summary-meta`，`.flush`；
  新模块 `./disclosure`（`mountDisclosure` / `enhanceDisclosures`，aria 同步 + 高度动画）。
- 二次确认 `./confirm`：`armConfirm(button, { onConfirm, timeout })`（`.btn` / `.btn-ghost` / `.btn-icon` / `.menu-item` 的 `.armed` 态）与 `confirm({ title, message, danger, input })` → `Promise`
  （`.overlay` + `.sheet.confirm`，焦点陷阱、初始焦点在取消、关闭后还原；输入版返回字符串或 null）。文案 zh / ja / en。
- 状态点 `.dot`（`.ok .warn .err .info .idle`，`.pulse`，新 token `--dot`）、`.dot-label`；徽标 `.badge-dot`、数字 `.badge`（`.neutral` `.float`）。
- 胶囊语义名 `.pill.ok/.warn/.err/.info/.neutral`（`green` `amber` `red` `slate` 为别名）；可点 `button.pill` / `a.pill`；计数 `.chip > .count` / `.pill > .count`；`.chip` 选中也认 `aria-pressed` / `aria-selected`。
- 进度条：`.bar.ok/.warn/.err/.info`、多段 `.bar.stacked > .bar-seg`、限额刻度 `.bar-mark`、不定进度 `.bar.indeterminate`、`.meter`（标签 + 数值 + 条）。
- 搜索框 `.field-wrap.search`（左侧放大镜、去掉原生清除键）、筛选条 `.filter-bar`（+ `.chip-row.scroll`、`.filter-meta`）。
- 登录卡外壳 `.auth-shell` + `.glass.auth-card`（`.auth-sub` `.auth-foot`），与 `.app-main` 叠用，手机键盘弹出时不跳。
- 校验态补全：Glide Select 触发器跟随原生 select 的 `aria-invalid` / `.invalid`；`.search` 校验失败时放大镜变红。

**可见变化**（都很小）
- `.pill` 的彩色描边浓度 50% → 45%（与 `.callout` 一致）。
- `textarea.field` 改为顶对齐，下方 `.field-msg` / `.hint` 与单行输入框同距（少了约 5px 行距）。
- `.bar` 加了 `position: relative`（给刻度与不定进度定位，外观不变）。

**应用侧怎么迁**（逐条前后对照见 DESIGN.md §16.3）
- 自写的列表行（用户行、流水行、项目行、消息行…）→ `.list-row`；`.row-hover` + `.inset-list` 可换成 `.list.bleed`，不换也照常。
- ▾ / ▸ 字符 + 自写显隐 → `<details class="disclosure">`；`window.confirm` → `await confirm({ … })`；自写的「再点一次确认」→ `armConfirm`。
- 自写状态点 / 红点 / 数字角标 → `.dot` / `.badge-dot` / `.badge`；胶囊新代码写语义名；自写多段条 / 限额刻度 / 「标签 + 数值」行 → `.bar.stacked` / `.bar-mark` / `.meter`。
- 自写搜索框图标与筛选条 → `.field-wrap.search` + `.filter-bar`；各自的登录卡 → `.auth-shell` + `.auth-card`。
- 新增运行时文件 `confirm.js` `disclosure.js`：用 `sync.sh` 同步的应用重新同步即可（已在清单里）。

## v0.28.1 — 2026-11-05

- 修：`.field-row` 里按钮比输入框矮（`.btn-small` 36 对 `.field` 44；输入框为防 iOS 聚焦缩放固定 16px 字号）。行里有 `.field` / `.field-wrap` 时，
  `.btn` / `.btn-ghost`（含 `.btn-small`）`align-self: stretch` 与输入框同高；拉高的 `.btn-small` 圆角跟输入框走 12（`.field.small` 行仍 8）。
  只有按钮的 `.field-row`、`.btn-icon` / `.pill` / `.chip` 不受影响；换到下一行的按钮只跟所在行等高。
- `.field-row > .field-wrap` 与 `.field` 一样吃剩余宽度（之前按内容宽）。

## v0.28.0 — 2026-11-04

**刻度 token + 全部现有组件按刻度统一**（DESIGN.md §3.1，手测页 `demo/foundations.html`）。类名、标记、JS API 不变，升级即生效；以下可见变化都是有意的。

**新增 token**（`tokens.css`「刻度」段，明暗无关）
- 字号 `--fs-xs/sm/md/base/body/title/input/lg/xl/2xl`（11 / 12 / 13 / 14 / 15 / 16 / 16 / 18 / 22 / 26）；行高 `--lh-tight/snug/body`（1.2 / 1.4 / 1.6）。
- 圆角 `--r-xs/sm/md/lg/pill`（6 / 8 / 12 / 16 / 999）；控件高度 `--h-sm/md/lg`（28 / 36 / 44）、列表行 `--h-row` 36、触屏最小 `--h-touch` 40。
- 间距 `--sp-1…6`（4 / 8 / 12 / 16 / 24 / 32）；焦点 `--focus` `--focus-ring` `--focus-offset`；时长 `--dur-fast/base/enter`（150 / 250 / 400ms）；
  模糊 `--blur-sm/md/lg`（8 / 14 / 18）；曲线 `--ease-out`（Branched Menu / Glide Select / Status Mark / Lattice Loader 的出场曲线收拢到这里）。
- 语义 `--info` `--tint-info-bg` `--danger`（= `--err`）；状态 `--hover-border`（accent 45%）、选中着色族 `--selected-bg`（12%）/ `--selected-border`（55%）。
- 合并：`--inc` 改为 `--ok` 的别名（两者同值，外观不变）。其余审计到的近似 token 明暗取值不完全相同，未合并。

**可见变化**
- 控件三档等高：`.btn` 42.4 → 44、`.btn-ghost` 44.4 → 44、`.field` 47.6 → 44（`min-height`，textarea 随内容）、`.field.small` 36.4 → 36、
  `.btn-small` 34.8 → 36、`.chip` 36.8 → 36、套 `.field` 的 Glide 38 → 44、套 `.field.small` 的 Glide 28 → 36、非 `.field` Glide 32 → 36（`size: "md"`）。
- `.btn` / `.btn-ghost` 改为 `inline-flex` 居中（文字与图标 / 转圈间隔 0.4em），`.btn` 补 1px 透明边框；左右内距 20 → 24，`.btn-small` 14 → 12；`.btn-ghost` 字重 500 → 600。
- 圆角：`.btn` `.btn-ghost` `.field` 10 → 12，`.btn-small` / `.field.small` 8，`.inner` `.callout` 10 → 12，`.sheet` 20 / 18 → 16（手机只圆上两角），
  工具位按钮 11 → 8，`.tabs` / `.seg` 轨道 11 → 12、内块 8（紧凑 9 / 7 → 8 / 6），菜单项 10 → 8，Glide 小块 10 → 8。
- 工具位按钮 `.corner-tool` 34 → 36（`.app-header` 最低高 54 → 56，工具位弹层缺省顶位置随之 +2；corner.js 实测值照常）；悬停不再上浮，按下 `scale(.97)`。
- `.tabs` / `.seg`：轨道内距 3 → 4、内块 30 → 28；`.compact` 轨道 30 → 28、内块 26 → 24；按下 `.96` → `.97`；焦点环改为向内收 2px。
- `.btn-icon` 30×28 → 28×28，`.xs` 24×22 → 24×24；悬停改为与其他有边框控件一致（描边 accent 45%）。`.pager-btn` 32 → 36，当前页改为凸起块（同 `.tabs` 选中）。
- 菜单项统一：`.menu-item` 13px / 约 32 高 → 14px / 36；`.account-menu-item` 约 40 → 36；语言列表短名方块 28 → 24；工具位三种菜单内距 6 → 8。
- `.close-x` 改为 32×32 方块、悬停衬底 `--hover-tint`；**留空**（`<button class="close-x" aria-label="关闭"></button>`）自动画 Lucide x，`.field-clear` 同理。
  `.field-clear` 在 44 输入框里右缘 2 → 6（`.field.small` 里仍 2），输入框右内距 36 → 42。
- 焦点：所有可交互元素统一 2px `--focus` 外框、外偏 2px（菜单项、输入框内按钮、横滚轨道里向内收 2px）；新增特异性为 0 的兜底规则（`a[href]` `button` `input` `select` `textarea` `summary` `[tabindex]`）。
  `.field` 聚焦由 3px 淡光环改为描边变色 + 2px 实线环（向内收 1px）；Glide 触发器、toast、Branched Menu（原下划线）同一圈环。补齐了原来没有焦点样式的
  `.btn` `.btn-ghost` `.btn-icon` `.chip` `.close-x` `.menu-item` `.corner-tool` 工具位三种菜单项 `.row-hover` `.msg-item` `.icon-cell` `.field-inset-btn` `.term-head` `.term-lvl`。
- hover：`.btn-ghost` 悬停文字由 accent 改为 `--text`；`.chip` `.field`（仅精确指针）悬停加描边；Depth Carousel 箭头悬停文字不再变 accent、描边改 `--hover-border`。
- disabled 透明度统一 .45（之前 .35 / .4 / .5 / .7 混用）：`.btn-ghost` `.btn-icon` `.field` `.pager-btn` Glide、Depth Carousel 箭头、终端窗级别键；新增 `.chip` `.close-x` `.corner-tool` 的禁用态。`.btn` 的实底熄灭态保留。
- danger：`.btn-ghost.danger` 常驻红字（之前只在悬停时变红）、悬停衬 12% 红底；`.account-menu-item.danger`（退出登录）同样常驻红字；新增实底 `.btn.danger`。
- selected：`.chip.active` 不变（换成 token），语言列表当前项 / 应用切换器当前项的底由 `--inner-bg` 改为 `--selected-bg`，Glide 选中项底 8% → 12%。
- `.callout.info` / `.toast.info` 由 accent 改为 `--info`（偏青，与蓝灰 accent 区分）；`.callout.ok` 描边 40% → 45%。
- 容器：`.panel` 内距 18 → 16，`.stat-card` 14/16 → 16，`.inset-list` `--inset` 18 → 16；`.sheet` / `.drawer` 头 16/18/10 → 16/16/8、体 → 4/16/16、脚 → 12/16/16，`.sheet-foot` 去掉上边线；
  `.sheet` 与 `.corner-panel` 补 `--pop-shadow`；toast 内距 13/14 → 12/16、字号 13.5 → 14。
- 文字：`.page-title` 700 → 600、`.stat-value` 700 → 600，两者与 `.panel-title` 等标题行高 1.2；`.panel-title` / `.drawer-head h*` 17 → 16；`.section-name` 字距 .14 → .12em、下边距 10 → 12；
  `.app-sub` 字距 .14 → .12em；表头字距 .05 → .06em；零散字号归并（10 → 11、11.5 → 12、12.5 → 12、13.5 → 14），终端窗正文 11.5 → 12、行高 1.65 → 1.6。
- 间距：`.form-row` 块底 14 → 16，`.hint` 上边距 6 → 4，`.section` 上边距 26 → 24，表格单元格 9/12 → 8/12，`.callout` 10/14 → 12/16，`.row-hover` 11/14 → 12。
- 动效：`.rise` / `.stagger` 入场 0.65s / 0.6s → 400ms；弹层 / 抽屉 / 菜单 / 工具位弹层出入 → 250ms；所有 `ease` 关键字改为 `--ease`。
- 触屏（`pointer: coarse`）：`.field.small` 最低 40，`.tabs` / `.seg` 缺省档轨道 40，`.btn-icon` 点按区扩到 40（外观不变）。

**清理**
- `icon-spin` / `dc-spin` 与 `spin` 三个相同关键帧合并为 `spin`；`.glide-select__menu` 的 `--gs-*` 缺省值与 `.glide-select` 合成一份；
  `.toast-region` 被覆盖的 `gap`、被盖掉的 toast 字号、多余的 `.update-link:hover` 删除。`corner.css` 重新生成。

**应用侧该做什么**
- 自写样式里写死的字号 / 圆角 / 高度 / 间距 / 时长换成 token：`font-size: var(--fs-sm)`、`border-radius: var(--r-md)`、`min-height: var(--h-md)`、`padding: var(--sp-3)`、`transition: … var(--dur-fast) var(--ease)`。
- 自写的焦点样式（`outline: none` + 光环）删掉或改为 `outline: var(--focus-ring)`；自写选中底改 `--selected-bg`；自写的 `.btn.danger` 底色可删，改用包里的。
- 关闭键里的 ✕ 字符可删，留空 `<button class="close-x" aria-label="关闭"></button>`（标签之间不要留空白）。
- 依赖 `.close-x` 旧尺寸（无宽高、`padding: 4px 8px`）或 `.btn-icon` 30 宽排版的地方检查一遍；校验失败的输入框加 `aria-invalid="true"`，说明放 `.field-msg.err`。

## v0.27.0 — 2026-11-04

- **新增 `./icons`：Lucide 线性图标**（73 枚精选，ISC），各站点的小按钮不再用字符（✕ ＋ − ‹ › ↗）凑。`icon(name, opts)` 返回 SVG 元素，`iconSvg(name, opts)` 返回字符串（React / 服务端拼接），
  `enhanceIcons(root)` 把 `<i data-icon="x">` 占位替换成 svg。选项 `size` `label` `className` `strokeWidth` `spin`；无 `label` 时为装饰（`aria-hidden`）。名字编译期穷举（`IconName`），另认 `alert-triangle` 等 Lucide 旧名。
- **新增 `.icon` 样式**：缺省 1em、对齐文字基线；在 `.btn-icon`（16px）/ `.btn-icon.xs`（14px）/ `.close-x`（18px）/ `.field-clear` / `.pager-btn` / `.toast-close` 里自动适配，
  在 `.btn` `.btn-ghost` `.chip` `.tab` `.seg > *` 里与文字间隔 0.4em。`.icon-spin` 转圈（reduced-motion 下不转）。
- 包内改用图标（可见变化）：外观弹层关闭键 ✕、Swipe Toast 语气图标与关闭键、分页器 « ‹ › »、Glide Select 箭头与勾、Depth Carousel 左右键与加载失败图标，外形换成 Lucide 同名图标。
- `LICENSE` 末尾附 Lucide（ISC）与 Feather（MIT）许可全文；DESIGN.md §16.2、§17。
- 应用侧：字符图标与自收的 SVG 图标可删，改用 `./icons`。Python 应用经 import map 引用 `@szyyw/design/icons.js`。

## v0.26.1 — 2026-11-02

- **`.app-main` 至少铺满一屏**：外框里直接有 `.app-main` 时（`.app-frame:has(> .app-main)`），外框改为纵向弹性布局、主体栏吃掉剩余高度。内容很短的页面（登录、空列表）半透明底不再在内容下方截断成一条横线；页头 / 页脚放在主体栏外面时只分剩余高度，不多出滚动。没有 `.app-main` 的外框不受影响。

## v0.26.0 — 2026-11-02

- **文字链接加常驻下划线**：v0.25.0 的蓝灰主色在暗色下与 `--text-dim` 几乎同色，链接混在说明文字里认不出来。新增公开类 `.link`（主色 + 1px 半透明下划线，悬停加深）；正文 / 提示 / 说明文字里不带 class 的 `<a>` 自动套用同一样式。带 class 的导航 / 控件链接不变。外观弹层的版本更新链接同样加下划线。
- 可见变化：上述范围内此前「继承文字色、无下划线」的链接，现在显示为主色加下划线。
- 应用侧：自写的主色链接样式可删，改用 `.link`。

## v0.25.0 — 2026-11-02

三项一起发：**暗色可读性**（只在暗色可见，浅色不变）、**缺省配色由青紫改为蓝灰**（明暗都可见）、**新增居中主体栏 `.app-main`**（纯新增）。
类名与标记不变，升级即生效。

**暗色可读性：模块 / 卡片 / 控件的边缘**（DESIGN.md §3「边缘与分隔」）
- 起因：暗色下卡片底与页面底几乎同色、只靠边框分开，而边框对卡片底只有约 1.35:1；输入框、次要按钮、胶囊、标签页轨道的描边对相邻表面只有 1.1–1.35:1。
- 改后（6 个背景主题实测，取最低值）：卡片 / 面板 / 弹层 / `.inner` / `.callout` / 表头线的边框对卡片底约 1.9:1；
  `.field` `.btn-ghost` `.btn-icon` `.chip` 工具位按钮的描边、`.tabs` / `.seg` 轨道外圈、`.switch` 关闭轨道对相邻表面 ≥ 3.1:1（WCAG 1.4.11）；
  分隔线 1.16 → 1.54:1，表格行线 1.2 → 1.43:1。气质不变：仍是 1px 细边，只是看得见了。
- 改了的 token（只改 `light-dark()` 的暗色分量）：
  `--glass-bg` `rgba(15,23,42,.55)` → `rgba(24,33,56,.62)`（卡片底与页面底拉开一层）；
  `--glass-border` `rgba(148,163,184,.18)` → `.34`；`--sheet-bg` `rgba(15,23,42,.92)` → `rgba(21,29,50,.94)`；
  `--line-soft` `.1` → `.24`；`--seg-track` `rgba(255,255,255,.043)` → `.06`；`--pop-shadow` 前面多一层 `var(--glass-inset)`。
- 新增 token（浅色取值与 v0.24.0 实际效果相同或为透明）：
  `--glass-highlight` + `--glass-inset`（`inset 0 1px 0`，卡片 / 弹层上沿的细内高光；暗 `rgba(255,255,255,.07)`，浅透明）、
  `--control-border`（可交互控件描边；暗 `rgba(148,163,184,.64)`，浅同 `--glass-border`）、
  `--seg-track-ring`（标签页 / 分段轨道外圈；暗 `rgba(148,163,184,.58)`，浅透明）、
  `--switch-track`（开关关闭轨道；暗 `rgba(148,163,184,.62)`，浅同之前的 text-dim 55%）、
  `--row-line`（表格行线；暗 `rgba(148,163,184,.2)`，浅同之前的 text-dim 12%）。
- 改了的规则：`.glass`、`.corner-tool` 加 `box-shadow: var(--glass-inset)`（`.glass.lift:hover` 保留高光）；
  `.field` `.btn-ghost` `.btn-icon` `.chip` `input[type="color"]` `.corner-tool` `.glide-select__trigger:not(.field)` 的描边改用 `--control-border`；
  `.switch` 轨道改用 `--switch-track`；`.tbl td` 行线改用 `--row-line`；`.tabs` / `.seg` 轨道加 `inset 0 0 0 1px var(--seg-track-ring)`。`corner.css` 同步重新生成。
- 浅色：逐 token 解析后与 v0.24.0 相同（唯一差别是 `--pop-shadow` 多一层透明内阴影），手测页逐元素计算样式无可见差异。
- 自写样式里拿 `--glass-border` 画输入件 / 按钮描边的应用，建议改用 `--control-border`。

**缺省配色由青紫改为蓝灰**（明暗都是有意的可见变化）
- 配色 id 仍是 `default`（存储兼容）；文案改为「蓝灰」/「ブルーグレー」/「Blue gray」。
- `--accent` `#0369a1 / #38bdf8` → `#4e5f78 / #9aaac2`（浅 / 暗），`--accent2` `#7e22ce / #a855f7` → `#6b5d93 / #b6a9d6`；`--grad` 随之变化。
  `--on-accent` 不变（暗色深字对渐变两端 ≥ 8:1，浅色白字 ≥ 5.8:1）。链接 / accent 文字对卡片：暗约 7.4:1，浅约 5.7:1。
- 跟随配色一起换：`--hover-tint`、`--tint-cyan-bg` / `--tint-violet-bg`（`.pill.cyan` / `.pill.violet` 现为蓝灰 / 灰紫，类名保留）、
  `--df-from` / `--df-to`（点阵）、全部 `--th-*`（渐变波浪 / 侧光 / 像素爆破）、`--chart-1` / `--chart-2`（蓝灰 / 灰紫），
  `--chart-6` 靛蓝 `#4338ca / #818cf8` → 品红 `#a21caf / #e879f9`（降低蓝色占比）；终端窗 `--term-accent` `#38bdf8` → `#9aaac2`；TechText 取色失败时的兜底色同步。
- `--bg` 与 `PALETTES` / `themeColorFor` 不变。

**新增：居中主体栏 `.app-main`**（DESIGN.md §15.1，手测页 `demo/app-main.html`）
- 结构 `.app-frame > .app-main > …`；`--page-max-w`（缺省 1080px）控宽、居中、两侧留空，`--page-pad-x` 左右内距（缺省 24px，≤640px 为 16px）。
- 自带半透明底 `--page-veil`（新 token，暗 `rgba(11,16,32,.52)` / 浅 `rgba(238,241,248,.62)`，明暗都生效），左右在内距里渐隐（`--page-veil-fade`）；
  窄屏铺满宽度、无横向滚动。底层在 `::before`（z-index -1），不新建层叠上下文，抽屉 / 弹层 / 工具位 / 吸顶标题层级不变。

**升级提示**
- CDN / npm 项目只改版本号；vendored 项目用 v0.25.0 的 `sync.sh`。
- 自写「定宽居中」容器的应用可改用 `.app-main`（删掉自写的 `max-width` / `margin: 0 auto`，保留上下内距）；带侧栏的布局不用。

## v0.24.0 — 2026-11-02

**Depth Carousel**（DESIGN.md §16，手测页 `demo/depth-carousel.html`）。纯新增，既有类与函数行为不变；`corner.css` 不变。

**新增**
- JS `./depth-carousel`：`mountDepthCarousel(el, { items, start, onChange, … }) → { goTo(i, { animate }), next(), prev(), index, count, setItems(items, start), refresh(), destroy() }`，
  另导出 `DEFAULTS`、`resolveEase`、`cubicBezier`。纵深轮播：当前卡片在最前，其余沿斜后方退远（变暗 / 模糊 / 倾斜）。
  用途：应用里点开照片时在 `.overlay` + `.sheet.wide`（无标题头）里看图，配 `mountOverlay`，不再跳全屏查看器或新标签页。
- 上游参数全保留（`cardWidth` 300、`cardHeight` 380、`radius`、`tint`、`depth`、`spread`、`tilt`、`tiltDirection`、`perspective`、`visibleCards`、`falloff`、`blur`、
  `duration`、`ease`、`autoplay`、`autoplayDelay`、`loop`、`controls`、`indicators`）；gsap 补间改为自写 rAF 补间（`ease` 认 gsap 常用名、`cubic-bezier(…)`、函数），零依赖。
- 尺寸自适应：`cardWidth` / `cardHeight` 为 `"auto"` 时按容器宽高与 `aspect` 填满（容器用 `--dc-height` 给高度）；卡片按像素尺寸排版，照片不糊；图片缺省 `object-fit: contain`。
- 拖动（鼠标与触摸，纵向手势交还浏览器）、← → Home End、左右按钮、圆点、横向滚轮；自动轮播在悬停 / 拖动 / 聚焦 / 标签页隐藏时暂停，减少动效时不轮播、切换无动画。
- 只创建可见范围附近的卡片（大量图片也不卡），加载中 / 加载失败有占位；超过 `maxIndicators`（24）张不显示圆点。
- a11y：`role="region"` + `aria-roledescription`、每张 `aria-label="3 / 8"`、当前项变化 `aria-live="polite"`（自动轮播时不播报）、按钮有 label；文案 zh / ja / en。
- 样式在 `components.css` 末尾「depth-carousel」段，颜色只取 token；CSS 变量 `--dc-height` `--dc-min-height` `--dc-tint` `--dc-fit`。

**升级提示**
- vendored 项目用 v0.24.0 的 `sync.sh`（清单加了 `depth-carousel.js`）；CDN / npm 项目只改版本号。

## v0.23.0 — 2026-11-02

**标签页与分段控件统一为「滑块分段」外观**（DESIGN.md §12.1，手测页 `demo/tabs.html`）。类名与标记不变，升级即生效——这是有意的可见变化。

**外观变化**
- `.tabs > .tab` 与 `.seg > button|a` 同一外观：浅底圆角轨道（36px 高、3px 内距、11px 圆角），各段 30px 高、14px / 500；
  选中项从「accent 色字 + accent 淡底」改为正文色字 + 凸起滑块（浅底 + 顶部高光 + 细投影），悬停浅底、按下轻微缩小、`:focus-visible` accent 外框。
  段内 `<svg>` 统一 16px、与文字间距 7px。参照 reactbits.dev 文档外壳的「Preview / Code」切换样式自行实现（§17）。
- `.tabs` 由整行宽改为宽度随内容（`fit-content`，仍是块级、放不下换行）；段间距 6px → 2px；≤767px 撑满一行、各段均分。
- `.seg` 去掉 1px 描边；字号 13px / 600 → 14px / 500（与 `.tabs` 一致）；新增 `.seg.compact`。
- `.tabs.compact` / `.seg.compact`：轨道 30px、段 26px、13px。`.tabs.scroll` 照旧横滚。
- 修正：`.seg` 选中项悬停时凸起底被悬停样式盖掉。

**新增**
- token：`--seg-track` `--seg-raised` `--seg-raised-edge` `--seg-raised-ring` `--seg-raised-shadow-color` `--seg-raised-shadow`（颜色 token + 固定几何）`--seg-hover` `--seg-muted` `--seg-text`。
- JS `./tabs`：`enhanceTabs(root?) → { refresh(), destroy() }`、`TABS_SELECTOR`。选中项下的凸起块改由轨道 `::before` 画并随切换滑动；
  不插入子节点，只写 `data-pill` / `data-pill-on` / `data-pill-ready` 与 `--tab-pill-x/y/w/h`；跟进动态插入的标签条、框架改 `aria-selected`、尺寸与字体变化；
  首帧不从 0 滑入；减少动效时无过渡。
- `mountChrome({ tabs })`：**缺省开启**（`false` 关闭，`{ root }` 限定范围），`handle.tabs`。

**迁移**
- 只用包类、没覆写的标签条无需改动。覆写过 `.tabs` / `.tab` / `.seg` 的 padding、高度、字号、底色的，删掉覆写（要更矮用 `.compact`）；
  `.glass` 不要直接加在 `.tabs` 上（挪到外层容器）。拿 `.chip` 或链接组当标签页的，换成 `.tabs > .tab` 或 `.seg`。
- vendored 项目用 v0.23.0 的 `sync.sh`（新增 `tabs.js`，`chrome.js` 依赖它）；CDN / npm 项目只改版本号。`corner.css` 不变。

## v0.22.2 — 2026-10-28

吸顶标题的玻璃底改得像一条完整的顶栏（DESIGN.md §13.2）。

- 玻璃底横向铺满视口：`sticky-heads.js` 实测元素到视口左右边的距离，写进元素上的 `--sticky-bleed-l` / `--sticky-bleed-r`，
  `::before` 按它向两侧外扩。之前玻璃底只覆盖内容列，在有主题背景的页面上像一块悬着的平板、两侧露出背景。不挂 JS 时退化为原来的宽度。
- 最下面一层吸住的标题（标题行未被小标题盖住时是标题行，否则是小标题）底边加一条 `--line-soft` 细线，玻璃区与下方内容分界清楚。
- vendored 项目用 v0.22.2 的 `sync.sh`；CDN / npm 项目只改版本号。

## v0.22.1 — 2026-10-14

修吸顶标题的两个显示问题（DESIGN.md §13.2）。

- `mountStickyHeads` 的下沿外侧 Gradual Blur 带改为**缺省不挂**（`blur: true` / 参数对象才挂）：v0.22.0 缺省挂带，
  最下层标题下方的正文被糊住，标题行那条带（标题行的子节点、层级高于小标题）还会压在吸上来的小标题上，看起来像两层标题之间有缝。
  现在内容只在滚进标题区域时被标题自己的玻璃底模糊。`blur?: false | object` 类型放宽为 `boolean | object`，传 `false` 的旧写法照旧可用。
- 实测的 `--sticky-top` / `--sticky-page-h` 改为向下取整（四舍五入可能留一条细缝）；`.section-head.sticky::before` 上沿多盖 1px。
- vendored 项目用 v0.22.1 的 `sync.sh`；CDN / npm 项目只改版本号。

## v0.22.0 — 2026-10-14

**吸顶标题**（DESIGN.md §13.2，手测页 `demo/sticky-heads.html`）。纯新增，既有类与函数行为不变。

**新增**
- `.page-head.sticky`：页面标题行吸顶（返回条 + 标题 + 操作一行排下，标题过长省略，`min-height: 52px`）；
  `.page-head` 单用不加样式（已有应用的 `.app-header.page-head` 修饰类不受影响）。
- `.section-head.sticky`：分块小标题吸在标题行下方（`top: --sticky-top + --sticky-page-h`）；每块包一层容器，滚到哪块显示哪块。
- 玻璃底（`--bg` 72% + `blur(14px)`，画在 `::before`）；层级 标题行 21 / 小标题 20，低于应用顶栏 30 与工具位 / 弹层（§3 层级表已补）。
- token 旋钮 `--sticky-top`（应用自己的顶栏高）、`--sticky-page-h`（页面有 `.page-head.sticky` 时 CSS 缺省 52px）、`--sticky-clear`（右侧给纵排工具位让位）。
- JS `./sticky-heads`：`mountStickyHeads({ root, offset, blur }) → { refresh, destroy }`，可选——实测标题行 / 顶栏高度写 `--sticky-page-h` / `--sticky-top`，
  写 `data-stuck` / `data-covered`（没吸住时玻璃底隐去），并在吸顶标题下沿挂 Gradual Blur；MutationObserver 跟进换页。另导出 `STICKY_HEAD_SELECTOR`、`BLUR_DEFAULTS`。
- `mountGradualBlur` 新选项 `outside`（缺省 false，旧行为不变）：模糊带作为元素子节点贴在该边外侧、随元素移动，越靠近元素越糊。

**兼容**
- 吸顶标题及其所在块的 `.stagger` / `.rise` 入场动画改为 backwards 填充（结束帧即自然值，看起来一样）：both 填充会让元素一直是
  backdrop root，玻璃底与模糊带糊不到外面。只作用于带 `.sticky` 的新标记，其余元素不变。
- `corner.css` 不变。

**升级提示**
- vendored 项目用 v0.22.0 的 `sync.sh`（清单加了 `sticky-heads.js`）；CDN / npm 项目只改版本号。

## v0.21.0 — 2026-10-14

**主题缺省随机、移除 aurora 配色、Target Cursor 修复**（DESIGN.md §2、§2.1、§2.2、§5、§16）。

**可见变化**
- **主题缺省「随机」**：外观弹层主题行第一个新增「随机」（zh 随机 / ja ランダム / en Random），并成为缺省。每个时间段（缺省 1 天，按本地日期换日）
  从全部主题里均匀抽一个，同一时间段内所有页面、所有标签页一致；换段时避开上一次抽中的主题。选中随机时提示行显示「本次：<主题名>」，
  主题参数段显示实际主题的参数。面板里从别的主题切回随机会立即重抽并开始新的时间段。抽到的主题加载失败会排除它再抽，全部失败回退星云。
- **移除「极光翠青」（aurora）配色**：tokens.css 的 `:root[data-palette="aurora"]` 两段（基础 token 与 `--th-*` 主题 token）、`PALETTES`、
  三语文案与 demo 里的切换按钮一并删除。存着 `aurora` 的用户回到缺省配色，首屏不闪。
- **只有一种配色时外观弹层不显示「配色」栏**（以后加回配色自动出现）。
- **Target Cursor**：修复点外观弹层右上角 ✕ 后准星跳到页面左上角——吸附中的按钮随弹层 `display: none`，矩形变成 (0, 0) 的 0×0，准星按它吸附。
  现在每帧校验吸附目标（脱离文档 / 不可见 / 尺寸为 0 / 不在指针下方即解除，回到真实指针位置），关闭弹层、换路由、移除元素、`hidden` 都覆盖；
  同时修复帧间隔变长（掉帧、切回标签页）时弹簧积分发散、准星飞出屏幕。

**接口**
- `./appearance-data`：`THEMES` 第一项为 `{ id: "random", random: true }`；`DEFAULT_APPEARANCE.theme = "random"`；未知主题回退 `random`（原 nebula）。
  新增 `RANDOM_THEME`、`REAL_THEME_IDS`、`FALLBACK_THEME`、`resolveThemeChoice(stored, explicit)`、`isRealTheme`、`pickRandomTheme`。
  `APPEARANCE_COOKIES` / `appearanceCookieNames(prefix)` 增加 `themeSet`（`<prefix>theme_set`）。`PaletteId` 只剩 `"default"`；新增类型 `ThemeChoice`。
- `appearanceAttrs`：theme 为 random 时不写 `data-theme`，写 `data-theme-mode="random"`（服务端不知道客户端会抽到哪个；配色与明暗照常铺）。
- `<html>`：`data-theme` 永远是实际挂着的主题，随机模式另有 `data-theme-mode="random"`。
- `./appearance`：`getAppearance()` / `onChange` / `onAppearanceChange` 的外观对象多 `resolvedTheme`（实际主题），`theme` 可为 `"random"`。
  新增 `randomEvery` 选项（`"day"` 缺省 / `"week"` / 毫秒数；`mountAppearance`、`mountChrome` 的 `appearance`、`configureAppearance` 均可传）、
  `rerollRandomTheme(failedId)`、`randomPeriodExpired(at, now, every)`。抽中的主题存在 localStorage `<主题键>_random`（不可用时退回同名 cookie）。
- 文案新增 `randomNow`、`themes.random`；删除 `palettes.aurora`。`scripts/check-tokens.mjs` 增加随机项、缺省主题与三语文案的检查。

**迁移规则**（一次性，cookie 与 localStorage 两种 persist、服务端读取与首屏片段同一条）
- 新增显式选择标记 `<主题键>_set`（如 `fl_theme_set=1`）。没有标记时，已存的 `nebula`（v0.19.0 之前唯一的主题，只能是缺省值）/ 缺省 / 非法值视为 `random`；
  已存的其他真实主题（v0.19.0 里用户点过的）保持。用户此后在面板里显式选任何主题（含 nebula、含随机）就写入标记，按其选择保持。

**首屏片段更新**（DESIGN.md §2.1）
- 静态页片段多读 `<prefix>theme_set`：随机 / 待迁移时只写 `data-theme-mode="random"`，实际主题由 `configureAppearance` 抽定后写入 `data-theme` 再挂背景。
  旧片段照旧可用（主题、迁移与已移除的配色都会被 `configureAppearance` 校正，不闪错色）。
- SSR：`readAppearanceFromCookies` 已含迁移，`appearanceAttrs` 按上面写属性；React 系应用给 `<html>` 加 `suppressHydrationWarning`（客户端会补 `data-theme`）。

**应用侧需留意**
- 服务端校验主题 / 配色白名单的：主题接受 `random`，配色去掉 `aurora`（或直接用 `normalizeAppearance`）。
- 保存账号级外观偏好的：`theme` 可能是 `"random"`；`resolvedTheme` 只供展示不要存。v0.19.0 期间存进库的 `nebula` 多半是缺省值，
  写回时连同显式标记一起存，或用 `resolveThemeChoice(theme, explicit)` 迁移。

## v0.20.0 — 2026-10-14

**新增分页器**（DESIGN.md §16.1）。纯新增，旧标记不受影响。

- `./pager`（`mountPager` / `pageItems`）：总数与范围、每页条数、首页 / 上一页 / 页码（省略号）/ 下一页 / 末页、跳页、← → 翻页、`setBusy`；
  zh / ja / en 文案，`labels` 可覆盖；窄屏收成「当前 / 总页数」。
- 新公开类 `.pager` 一族（components.css 末尾）。

## v0.19.0 — 2026-10-14

**背景主题可插拔、鼠标效果、一批交互组件与控件**（DESIGN.md §2、§4.1–§4.2、§5、§16、§17）。纯新增为主；可见变化是 toast 与 `.switch` 的新外观。

**新增**
- 背景主题：`html[data-theme]` 取值扩展为 `nebula`（缺省）/ `cursor-grid`（光标网格）/ `gradient-waves`（渐变波浪）/ `side-rays`（侧光）/
  `pixel-blast`（像素爆破）/ `particles`（粒子），新增 5 个；切换不刷新页面，只加载当前主题。上游参数全部保留，**每个主题的参数都在外观弹层里可调**
  （按主题 `meta.params` 自动生成控件），每个主题分别持久化。WebGL 主题为原生 WebGL2（降级 WebGL1）、零依赖，带 fps / DPR 上限、
  视口外与隐藏标签页暂停、丢上下文恢复；颜色全部取自 token，配色 / 明暗切换即时换色。
- 新模块 `./theme-background`（`mountThemeBackground` 等）、`./themes`（注册表 `THEME_REGISTRY` / `loadTheme`）与 `./themes/<id>`（主题模块接口见 `themes/types.d.ts`）。
- 新 token：`--th-gradient-waves-horizon / -wave / -crest`、`--th-side-rays-1 / -2`、`--th-pixel-blast-color`（default / aurora × light / dark）。
- 鼠标效果 `html[data-cursor]`：默认 / Target Cursor，外观弹层里切换（仅精确指针设备），选回默认完全恢复系统光标；随外观持久化（`<prefix>cursor`）。
  `./appearance` 新增 `configureCursorEffect`、`mountCursorEffect`、`getCursorEffectStatus`，`./appearance-data` 新增 `CURSORS`。
- `./target-cursor`（`mountTargetCursor`）、`./gradual-blur`（`mountGradualBlur` / `enhanceGradualBlur`，不默认挂到任何页面）、
  `./branched-menu`（`mountBranchedMenu`，备用组件，未接入现有界面）。
- Swipe Toast：`toast()` 新增可选项 `title`、`action`、`icon`、`closeButton`、`pauseOnHover`、`onClose(reason)`。
- Squish Switch：`./switch` 的 `enhanceSwitches()` 为 `.switch` 加指针拖动、速度拉伸与回弹（可选）；`.switch` 新增 `--sw-*` 旋钮与 `:focus-visible` 描边。
- `./glide-select`（`enhanceSelect` / `enhanceSelects`，原生 `<select>` 的渐进增强）、`./status-mark`（`mountStatusMark` / `enhanceStatusMarks`）、
  `./lattice-loader`（`mountLatticeLoader`，方格波浪 + 秒表）。新公开类见 DESIGN.md §11。
- DESIGN.md §17「出处与许可」：React Bits 移植件（MIT + Commons Clause）与 Hugeicons 图标的统一说明。

**可见变化**
- toast 换成 Swipe Toast 外观：卡片带标题 / 描述排版、按 tone 的线性图标（不再是实心圆点）、底边剩余时间引线，可下滑或 Esc 关闭；
  `toast(message, { tone, timeout })` / `clearToasts()` 的调用与语义不变。components.css 中段被覆盖的旧 toast 规则与 `@keyframes toast-in / toast-out` 已删除。
- `.switch` 换成 Squish 动效（颜色渐变、按下压扁、过冲回弹），标记、尺寸与布局不变；`prefers-reduced-motion` 下无位移动效。
- 外观弹层：新增主题行与鼠标效果行；「背景参数」段改为通用「主题参数」段。
- 配色对所有主题通用（不再随主题过滤）。

**兼容**
- nebula 参数沿用 `szyyw:dotfield`（其余主题 `szyyw:theme-params:<id>`）；`mountDotField` / `mountDotFieldSettings` / `restoreDotFieldSettings` /
  `mountAppearancePanel({ field })` 不变；`dotField.onSave` 第一个参数不变，新增第二参数 `{ theme, params, all }`；
  `onChange` 的 appearance 多了 `cursor` 与 `themeParams`。`mountAppearance()` 返回值新增 `background`，`field` 在非 nebula 主题时为 null。
- `appearanceCookieNames` / `readAppearanceFromCookies` / `normalizeAppearance` / `appearanceAttrs` 增加 cursor，只传三项键名的旧调用照旧可用；未知主题 id 回退 nebula。
- 静态页首屏片段推荐多读一个 cursor 键（DESIGN.md §2.1），旧片段可继续使用。
- `corner.css` 重新生成（`.switch` 新规则）。

**升级提示**
- **vendored 项目必须用 v0.19.0 的 `sync.sh`**：`appearance.js` 现在静态依赖 `theme-background.js`、`themes/index.js`、`themes/nebula.js`，
  用旧清单同步会让外观整体加载失败。新清单含 `themes/` 子目录（含 WebGL 主题共用的 `themes/_gl.js`）与全部新模块。
- CDN 项目只改版本号即可（模块之间相对 import，主题按需加载）。
- 自己在 CSS 里覆写过 `.toast` / `.toast-icon` / `.switch` 外观的应用检查一下效果。

## v0.18.0 — 2026-10-14

**新标题字样**（取自门户主页左上角，DESIGN.md §7「标题字样」）。`.app-title` 的外观是**有意的可见变化**，其余类与函数行为不变。

**变化**
- `.app-title`：700 + 整行 `--grad` 渐变、26px（≤640px 22px）、`line-height: 1.25`、`letter-spacing: 0.01em`
  → **Geist 600、整行纯色 `var(--text)`、`clamp(28px, 7vw, 44px)`、`line-height: 1.1`、`letter-spacing: -0.01em`**。
  去掉了 `background` / `background-clip: text` / `color: transparent`；想保留一段渐变就在标题里用 `<span class="grad-text">…</span>`。
  另加 `text-wrap: balance`：375 宽时约 28px，11 个字的长标题在页头里均分成两行、不溢出、不留单字孤行。
- `mountChrome` 的 `techText` 缺省由 `false` 改为**开启**，缺省选择器 `".app-title, .wordmark"`；`techText: false` 可关闭，字符串 / 对象写法照旧。
  新增跟进：MutationObserver 观察 `document.body`（childList + subtree），之后插入的匹配元素自动增强、脱离文档的元素销毁 handle；
  `handle.techText` 是当前 handle 数组，`destroy()` 断开观察并全部销毁。

**新增**
- 公开类 `.wordmark`：与 `.app-title` 同字体 / 字重 / 字距 / 纯色，不设字号（继承），用于登录页等非左上角标题。
- 字体 `fonts/Geist-Variable.woff2`（Geist 1.7.2 可变字重，SIL OFL 1.1，许可原文 `fonts/OFL.txt`），`package.json` `files` 加入 `fonts/`；
  `components.css` 顶部 `@font-face "Geist"`（相对 URL，`font-display: swap`）。缺字体时回退到正文字体链。
- `sync.sh`：`FILES` 加入 `fonts/Geist-Variable.woff2` `fonts/OFL.txt`，支持清单里的子目录；`VENDORED.md` 清单行的 sed 改用 `|` 分隔（清单含 `/`）。

**升级提示**
- 不想要 TechText 的应用传 `techText: false`；自己调过 `enhanceTechText(".app-title")` 的可以删掉（重复挂载返回同一 handle，不删也无害）。
- 覆写过 `.app-title` 字号 / 渐变的应用检查一下左上角；用旧版 `sync.sh` 同步 v0.18.0 不会带上 `fonts/`（标题回退到正文字体），请用 v0.18.0 的 `sync.sh`。
- `corner.css` 不变。

## v0.17.0 — 2026-10-13

纯新增（month 修复除外），既有类与函数行为不变；设计细则见 DESIGN.md §15，手测页 `demo/utilities.html`。

**新增**
- 清除键契约 `.field-wrap` + `.field-clear`（框内最右、可点区域 ≥ 32px）。
- 工具类（`u-` 前缀）：`.u-m0`、`.u-mt-1…4`、`.u-mb-1…4`、`.u-gap-1/2/3/4/6`（能压过 `.row/.stack/.spread` 的 10px）、`.u-ai-center/start`、`.u-jc-between`、
  `.u-nowrap`、`.u-flex-none/1`、`.u-min-w-0`、`.u-clickable`、`.u-fw-600/400`、`.u-block`、`.u-ta-right`。
- `.field.w-sm/.w-md/.w-lg`、`.sub-hint`、`.inset-list` + `.row-hover`、`.chip-group` + `.chip-group-label`、`.field-inset` + `.icon-grid`、
  `.btn-icon`（`.xs`）、`.msg-list` / `.msg-item`、`.back-link`。
- JS `./overlay`：`mountOverlay(overlayEl, { onClose, lockScroll })`——按下与松开都在遮罩上才关、嵌套滚动锁引用计数、Esc 关最上层；SSR 可 import。
  `sync.sh` 的 `FILES` 同步加入 `overlay.js`。

**修复（month iOS）**
- `input[type="month"].field` 与 date / datetime-local 同款处理（收缩、左对齐、`::-webkit-date-and-time-value` 左对齐），
  并排时不再被 iOS 固有宽度截断。这是唯一的既有行为变化。

## v0.16.0 — 2026-10-12

**新增 `.section-head`**（`components.css`，DESIGN.md §13.1）：分区标题行（`.section-name` + 右侧操作按钮），行下 12px，窄屏换行 8px 12px，内部 `.section-name` 边距归零。
修复「`.spread` + `.section-name` 的按钮贴着下方内容」这一通用缺陷。纯新增，`.spread` / `.section-name` 不变，既有页面零视觉差异。

## v0.15.0 — 2026-10-09

**新增 TechText 字标**（`./techtext`，新文件 `techtext.js` / `techtext.d.ts`，已进 `exports` / `files` 与 `sync.sh` 清单）。纯新增、缺省不开，向后兼容：
v0.14.2 的 `demo/appearance.html`、`demo/forms.html`、`demo/components-v013.html`、`demo/components-v014.html`（dark / light × 1024 / 375）逐元素计算样式与位置零差异。

- `mountTechText(el, options?)` → `{ refresh(), destroy() }`；`enhanceTechText(selectorOrRoot = ".app-title", options?)` → handle 数组。
  把已有标题渐进增强为 canvas 字标，缺省与 React Bits 官方演示一致：`reveal: "letter"`（只揭示光标下的那个字母，配选框 / 四角 / specks / 标注）、
  `sweep: "loop"`（无指针时扫描点在文字上往复，选框逐字跳）、`specks: 15`；字母可拖离基线、松手弹簧回位。
  文字 / 字体 / 逐字位置都取自 DOM，启用前后布局零位移；原文字留在无障碍树（填充透明），canvas `aria-hidden`；
  渐变字逐段按元素自己的 `background-image` 原样画（含 `<span class="grad-text">` 混排），主题 / 配色 / 明暗变化只换色不重建。
  参数按字号缩放，字号 < `minLabelFont`（18）不画标注；悬停只在 `pointer: fine`；拖拽鼠标 / 触屏都可用（`touch-action: pan-y`），
  拖拽后的 click 与原生链接拖拽被拦下（元素在 `<a>` 里不误跳转）；reduced-motion 静态显示；forced-colors 与打印不启用。
  性能：所有实例共用一个 rAF，无交互时限 30fps，离开视口 / 隐藏标签暂停。
  首帧同步绘制、画成功后才隐藏原文字（修掉了预发布版本在后台标签 / 隐藏窗格里加载时整段空白、画布停在 300×150 的问题）。
- `mountChrome({ techText })`：`true` = `enhanceTechText(".app-title")`，也可传选择器或 `{ selector, ...选项 }`；缺省不开。`handle.techText` 为 handle 数组，`destroy()` 一并销毁。
- `components.css`：`.tech-text` 选中色、`.tech-text-canvas`（定位等由 JS 写行内样式，不加载 components.css 的应用也能用）。`corner.css` 不变。
- DESIGN.md §14（出处、许可、API、使用场合、可访问性约定），§11 公开 API 清单；新增 `demo/techtext.html`（尺寸 20 / 28 / 40、中英日、文字动态变化、
  非渐变字、「全部域名」字标列表）。
- 出处：React Bits「TechText」（Copyright (c) 2026 David Haz），许可 MIT + Commons Clause License Condition v1.0；参考件在 `reference/reactbits/`（gitignored）。
  Commons Clause 限制再分发组件本身；包作者知情并决定随本包发布供自己的站点使用，见 DESIGN.md §14。

## v0.14.2 — 2026-10-09

- **毛玻璃在 Next.js 应用的 Chrome / Android 上失效**：`components.css` 里 7 处都是先写 `backdrop-filter` 再写 `-webkit-backdrop-filter`，Next.js 的 CSS 处理（lightningcss）会把这种顺序里的标准属性吞掉，只留带前缀的那条，Chrome 算出 `none`——`.glass` / `.overlay` / `.sheet` / `.corner-panel` / `.menu` / `.drawer` 全都没有模糊（手机弹层「透字」就是这个）。改为先 `-webkit-` 后标准，两条都会保留。Safari 与不经构建直接引用（vendored）的应用本来就正常。cosme 定位。`corner.css` 已重新生成。

## v0.14.1 — 2026-10-09

- **`[hidden]` 永远隐藏**：`components.css` 加全局 `[hidden] { display: none !important }`。之前 `.overlay`（flex）、`.stack`、`.callout`、`.row` 等自带 `display` 的类会盖掉 `hidden` 属性（某看板类应用迁移时复盘页一块空表单因此一直露着），应用只能各补 `.x[hidden]` 兜底——现在可以删掉这些兜底。可见变化：只影响「写了 `hidden` 却被类的 display 显示出来」的元素，它们现在按本意隐藏。`corner.css` 不含全局规则，不变。

## v0.14.0 — 2026-10-09

各应用迁到设计包时发现的缺口（cosme-vault 迁移为主）。**纯新增、向后兼容**：v0.13.1 的 `demo/appearance.html`、`demo/forms.html`、
`demo/components-v013.html`（dark / light × 1024 / 375 × 外观弹层开合）逐元素计算样式与位置零差异。
唯一会影响已有标记的一处：`.sheet-head` 里**只有**一枚 `.close-x`（没有标题）时，✕ 从靠左改为靠右、头部从 57px 收到 41px。

- **`.sheet.wide`**：宽版弹层，桌面 `max-width: 760px`（普通 560px），给「大图 + 键值表」的详情（cosme 奖品详情）；手机仍是底部全宽抽屉。
- **无标题 `.sheet-head`**：头里只放 `.close-x` 时自动 `justify-content: flex-end` + `padding: 10px 18px 0`（✕ 与有标题时同一右缘）。
  选择器 `.sheet-head:where(:has(> .close-x:only-child))`，特异性与 `.sheet-head` 相同。DESIGN.md §8 有示例。
- **`.term-lvl:disabled` / `.term-copy:disabled`**：熄灭态（`--term-dim` 60%、无描边、`not-allowed`，悬停不亮；active 的级别禁用后也熄灭）。
- **`.pill.slate` / `.pill.pink`**：slate = 中性灰蓝「未知 / 未定」（cosme「未知模式」，与 amber「已下架」、violet「待选择」分开），pink = 补充色。
  新 token `--slate` `--pink` `--tint-slate-bg` `--tint-pink-bg`（default 与 aurora 各一套，light-dark；aurora 的 slate 略偏青）。corner.css 随之重建。
- **外观弹层内置「仅本地保存」提示**：`dotField.note: true`（`mountAppearance` / `mountAppearancePanel` / `mountChrome` 的 `appearance.dotField`，
  以及 `mountDotFieldSettings({ note: true })`）显示内置文案 `localOnly`：「仅保存在本浏览器」/「このブラウザにのみ保存されます」/「Saved in this browser only」，
  随 locale 切换；`labels.localOnly` 可改词；传字符串照旧原样显示。cosme 迁移时这句因包无内置文案而丢了。
- **`--sheet-bg` 不变**（评估结论）：375 宽、背后满屏文字、light / dark × default / aurora 实测，标准用法（`.overlay` 遮罩模糊 + 92% / 94% 底色）下
  弹层空白区亮度起伏约 2/255，背后文字不可辨；去掉遮罩模糊（弹层自身 18px 模糊仍在）也是约 2/255。只有 `backdrop-filter` 完全失效时
  起伏约 8/255、能看出字形——那是挂载方式问题（弹层应 Portal 到 body 下、配 `.overlay`），不靠调 token 解决。
- DESIGN.md：§12「替代谁」更正——cosme 的 `.acct-seg` 是账号进度条色段，不是分段控件，不是 `.seg` 的替代对象；新增 §13（v0.14.0 对照表），§11 公开类清单补齐。
- 新增 `demo/components-v014.html`（不进 `files`）。

## v0.13.1 — 2026-10-09

- 修 `--lift-shadow`：之前把整条阴影写进 `light-dark()`（它只接受颜色），浏览器算成 `none`，`.lift:hover` 的投影从未生效。改为 `--lift-shadow-color: light-dark(…)` + `--lift-shadow: 0 10px 32px var(--lift-shadow-color)`。可见变化：`.lift` 卡片悬停时出现设计稿里本来就有的投影。

## v0.13.0 — 2026-10-09

补齐各应用自写 / 借用内部类的缺口（审计了 portal、jppost-tracker、claude-bridge、cosme-vault 及另外几个私有应用）。
**纯新增、向后兼容**：既有类 / 函数 / DOM / 存储键对现有标记不变——v0.12.0 的 `demo/appearance.html`、`demo/forms.html`
（dark / light × 1024 / 375 × 外观弹层开合）逐元素计算样式与位置零差异；切换器 / 账户菜单不传 locale 时 DOM 逐字节相同。
例外（规格明确要求、会影响已有标记的三处）：已禁用的 `.field` 现在显示熄灭态（之前与可用态无区别）、`.switch:disabled` 同理、
写了 `class="field small"` 的元素变紧凑（某看板类应用唯一用处有自己更高特异性的覆盖，实际无变化）。

- **工具位按钮公开化**（给 portal 的管理 / 账户 / 退出、某记账类应用的通知等）：`.corner-tool` 移入公开 API（样式不变）；
  新增 `.corner-badge` 角标（空 = 小圆点 / 数字 = 计数 / hidden）；corner.js 新增 `createCornerButton({ icon, label, order, onClick, href, badge })`
  → `{ el, setBadge, destroy }`。替代 portal 照抄的 `.pf-tool` 与各自拼的角标。外观按钮的「有新版」角标仍是原来的 `::after` 小点，未改。
- **`--corner-rail-w` + `.corner-clear`**：corner.js 再发布「视口右缘 → 工具位左缘」的实测宽度（横排 / 纵排、按钮增减、resize 都重算，
  MutationObserver 兜底项目直接 append 的按钮）；`.corner-clear` 给顶栏让位。替代各应用顶栏写死的 `padding-right`。新 token `--corner-gap`（12px）。
- **切换器 / 账户菜单多语言**：新 `chrome-text.js`（`./chrome-text`，零 DOM）内置 zh / ja / en；`mountAppSwitcher({ locale })`、
  `mountAccountMenu({ locale, labels })`（含角色名，未知角色原样），两者 handle 加 `setLocale()`。不传 locale = 旧中文文案。替代应用 i18n 里各抄的一份。
- **语言切换 `mountLocaleToggle()`**（新 `locale-toggle.js`，`./locale-toggle`）：工具位 order 15，短名按钮 + `.corner-panel` 列表，
  `claimCornerPanel` 互斥。`CORNER_ORDER.locale = 15`。替代应用自写的语言切换控件。
- **一站式 `mountChrome()`**（新 `chrome.js`，`./chrome`，新项目首选）：外观 + 切换器 + 账户 + 语言一次挂齐，`setLocale` 同步全部、画布不重建；
  `portal: null` = 非 SSO。替代每个应用入口里那一串 mount 调用与语言联动胶水。
- **`corner.css`**（`./corner.css`）：只含工具位及其弹层，零全局规则，给 claude-bridge 这类自有样式体系的应用配 tokens.css 单独挂。
  由新脚本 `scripts/build-corner-css.mjs` 从 components.css 的 `@corner:begin/end` 段落 + 弹层依赖的公开类（限定到工具位内部）生成，`--check` 防过期。
  实测 corner.css 独立挂载与 components.css 下的工具位 / 四种弹层计算样式零差异。
- **新公开组件**（components.css，DESIGN.md §12 有「替代谁」对照表）：`.warn-text` `.hint` `.callout`(+ok/warn/err/info)
  `.tabs/.tab`（与 jppost / 某看板类应用自写的 `.tab` 同外观）`.seg` toast（新 `toast.js`，`./toast`：`toast(msg, { tone, timeout })` / `clearToasts()`）
  `.field.small` `.field:disabled` `.switch:disabled` `.spinner` `.tbl.sticky` `.tbl.hover` `th[aria-sort]` `th.sorted` `.col-num`
  `.menu/.menu-item`（新 `menu.js`，`./menu`：`attachMenu()` 打开时搬到 body 下 fixed 定位，表格里不被裁）`dl.kv` `.drawer`（z 51）`.app-header/.app-brand/.app-title/.app-sub/.app-actions`。
- **tokens**：`--chart-1…6`（default / aurora 各一套，light-dark）、`--pop-shadow`（+ `--pop-shadow-color`）、`--on-err`、`--corner-gap`。
  `check-tokens.mjs` 照旧通过。
- `.tbl .num` **没有**改成右对齐（某记账类 / 某控制台类应用的表格用 `.num` 标日期与计数，改了会跳）；数字列右对齐用新的 `.col-num`。
- `sync.sh`：文件清单加入 corner.css / chrome-text.js / locale-toggle.js / chrome.js / toast.js / menu.js（现为 18 个运行时文件）；
  已有 `VENDORED.md` 时连「同步到此目录的文件」一行一起刷新（没有就补上）；README / 脚本头部的一行用法改为从目标 tag 取 sync.sh。
- 新增 `demo/components-v013.html`（不进 `files`）。
- 记录：`--lift-shadow` 把阴影整条写进 `light-dark()`，实测计算为 `none`（`.lift:hover` 阴影从未生效）；修它会改外观，本版未动。

## v0.12.0 — 2026-10-09

外观文案与接线收进包里，应用不再各抄一份。旧 API 签名不变；可见变化只有三处：外观弹层不传 labels 时配色名显示中文名而不是 id、版本行的「版本」改叫「设计包版本」、「复制升级命令」改为 tarball 形式。

- **新增 `appearance-text.js`（导出路径 `./appearance-text`）**：外观弹层 / 🌗 / 背景参数控件的内置 zh / ja / en 文案，`appearanceText(locale, overrides)`（"ja-JP" 也认，不认识回退中文，缺键按中文补齐）。零 DOM。
- **各 mount 函数加 `locale`**：`mountAppearancePanel`（缺省 "zh"）、`mountSchemeToggle`、`mountDotFieldSettings`（后两者不传仍是旧缺省）。`labels` 照旧逐键覆盖，新增 `labels.controls` 覆盖背景参数控件名——控件名之前写死中文。
- **新增 `mountAppearance()`**（`./appearance`）：一个调用挂齐 configureScheme + configureAppearance + 点阵背景 / 光斑 + 🌗 + 外观弹层，`cookiePrefix` 统一三项存储键，`handle.setLocale()` 切语言只重挂按钮与弹层、画布不重建。
- **新增 `appearanceCookieNames(prefix)`**（`./appearance-data`）：服务端 `readAppearanceFromCookies` 与客户端用同一个前缀。
- 版本行缺省升级命令改为 `npm i "https://codeload.github.com/<repo>/tar.gz/refs/tags/v<x>"`（node:alpine 构建镜像不带 git，`github:` 形式装不上）；vendored 项目照旧传自己的 `command`。
- `sync.sh` 文件清单加入 `appearance-text.js`（现为 12 个运行时文件）。
- `demo/appearance.html` 改用 `mountAppearance` 并加语言切换。

## v0.11.0 — 2026-10-08

修「输入框和按钮粘在一起」。现有标记不改代码升级不会出现新的布局破坏：新增类是纯新增，`.form-row` 兜底只在原来贴死（0px）的地方补间距。

- **新增 `.field-row`**：输入框 + 按钮（或多个小控件）一行——flex、`gap: 8px`、居中对齐、放不下就换行；`.field` 吃剩余宽度（基准 12rem），`.btn` / `.btn-ghost` / `button` / `.pill` / `.chip` 不伸缩，行内 `<label>` 去掉块级下边距。可与 `.form-row` 叠加（`class="form-row field-row"`）。
- **`.form-row` 兜底**：`.form-row` 仍是块级、不排版（label + 控件 + 提示的现有用法逐像素不变）；只在它的直接子级「控件后面紧跟按钮 / 另一个控件」时给后者 `margin-top: 8px`（之前 100% 宽的输入框把按钮挤到下一行后上下贴死）。叠了 `.field-row` 的不生效；规则全在 `:where()` 里，特异性 0。
  - 没有加全局的 `.field + .btn` 相邻规则：多数这类组合在 `.row` / 自有 flex 容器里已有 gap，外边距会叠成双倍、并在横排里把按钮顶歪。
- **`.btn:disabled` 改为实底「熄灭」态**（`--inner-bg` 底 + `--text-dim` 字 + inset 描边），不再是 0.45 透明度的渐变——半透明紫挨着输入框边界看不清，像粘连（cosme 报过，并已自行这样覆写）。描边用 inset 阴影，尺寸不变、切换不跳。项目自己的 `.btn.xxx { background }` 变体请写成 `:not(:disabled)`。
- DESIGN.md 新增 §10「表单排版」（`.form-row` / `.field-row` / `.stack` 各管什么、示例）与 §11「公开类与内部类」（`.settings-panel` / `.panel-body` / `.ctl*` / `.appearance-*` 等是组件内部实现，项目不要借用；项目自有样式不要重名公开类）。
- 新增 `demo/forms.html` 手测页（不进 `files`）。

## v0.10.0 — 2026-10-07

纯新增，旧 API（`mountDotFieldSettings` / `configureScheme` / `mountSchemeToggle` / `mountAccountMenu` / `mountAppSwitcher` …）签名、行为、DOM、class、存储键一律不变。

- **新增 `appearance-data.js`（导出路径 `./appearance-data`）**：主题 / 配色 / 明暗的选项表与纯函数——`THEMES` / `PALETTES`（含 `bg.dark` / `bg.light`）/ `SCHEMES` / `DEFAULT_APPEARANCE` / `APPEARANCE_COOKIES` / `normalizeAppearance` / `themeColorFor` / `readAppearanceFromCookies` / `appearanceAttrs`。零 DOM、零 import，服务端可直接 import（SSR 读 cookie 铺 `<html>`、算 theme-color）。
- **新增 `appearance.js`（导出路径 `./appearance`）**：`getAppearance` / `setAppearance` / `onAppearanceChange` / `configureAppearance` / `mountAppearancePanel` / `openAppearancePanel`。
  - `mountAppearancePanel`：统一「外观」弹层（配色 / 明暗 / 折叠的背景参数 / 版本行），是 `mountDotFieldSettings` 的上位替代——**两者二选一**（同一枚调色板按钮、同 order 20、同一份 `szyyw:dotfield`）。
  - 🌗 改明暗也会广播 `szyyw:appearancechange`（`changed = ["scheme"]`），应用只在 `onChange` 一处存账号级偏好。
  - `openAppearancePanel()`：打开最近一次挂出的外观弹层（设置页「打开外观」按钮用），没挂返回 false。
- `scheme.js` 新导出 `refreshThemeColor()`：换配色后重算 `<meta name="theme-color">`，不必整页刷新。
- `settings.js` 内部重构：控件 / 版本行 / 按钮 / 骨架 / 开合拆成 `@internal` 导出（`.d.ts` 不声明）供外观弹层复用；`mountDotFieldSettings` 的 DOM 与行为逐字节不变（旧版与新版逐步对比 outerHTML / localStorage 一致）。
- `components.css` 新增 `.appearance-panel` / `.appearance-advanced*` 少量布局规则，视觉沿用 `.settings-panel` / `.chip` / `.ctl`。
- `sync.sh` 文件清单加入 `appearance.js` / `appearance-data.js`（现为 11 个运行时文件）。
- 新增 `scripts/check-tokens.mjs`（断言 `PALETTES` 与 tokens.css 的 `--bg` 一致）与 `demo/appearance.html`（静态手测页），均不进 `files`。
- DESIGN.md 新节 §2.1「外观的持久化与首屏」；§5「背景参数」小节扩写为「外观」；§3 层级表修正 v0.9.0 遗留（删已不存在的 `.panel-backdrop`，`.settings-panel` 44 → `.corner-panel` 46）。

## v0.9.0 — 2026-10-05

- **工具位弹层统一为 `.corner-panel`**：背景参数、应用切换器、账户菜单同一种位置、底色、开合与动效（DESIGN.md §5「工具位弹层」）。
  - `corner.js` 实测发布弹层锚点 `--corner-panel-top` / `--corner-panel-right`：横排贴工具位下方，纵排贴工具位左侧、顶端对齐（之前纵排时切换器 / 账户菜单挂在第一枚按钮下方，压住下面的按钮）。窗口缩放时重算；`claimCornerPanel` 打开前会先量一次。
  - 底色改用 `--sheet-bg`（比 `--glass-bg` 不透明），高度随内容、上限视口。
- **背景参数从抽屉改为弹层（破坏性的视觉变化）**：去掉遮罩（`.panel-backdrop` 已删）、不再锁 `body` 滚动（之前滚动条消失导致整页横跳）、不再从右侧滑入、不再抢焦点；点外面 / Esc 关闭，与切换器 / 账户菜单互斥。`.settings-panel.open` 不再使用，开合用 `hidden`。
- 项目自己挂进工具位的按钮，面板加 `glass corner-panel` 两个类并在打开时调 `claimCornerPanel` 即可对齐，不要再自己写 top/right。

## v0.8.0 — 2026-10-02

- 新增 `account.js` / `mountAccountMenu()`（导出路径 `./account`，`./switcher` 也转导出）：右上角工具位 order 6 的账户菜单。读 portal `/api/me`：未登录显示「登录」，弹 `/login?popup=1` 小窗（被拦则整页跳 `/login?rd=…`），只接受 portal 源的 `szyyw-portal:login` 消息 → `onChange` → reload；登录后显示首字圆形头像，面板含用户名 + 角色徽章 + 「账户设置」（`/?account=1`）+「登出」（`POST /api/logout`，失败面板内提示）。网络错误时不渲染，3s 后重试一次。
- `corner.js` 新增 `claimCornerPanel(close)`：工具位下方面板互斥，切换器与账户菜单同一时刻只开一个。
- `components.css` 新增 `.account-login` / `.account-avatar` / `.account-menu*` 样式。
- `sync.sh` 文件清单加入 `account.js`（现为 9 个运行时文件）。

## v0.7.0 — 2026-10-01

- 新增 `switcher.js` / `mountAppSwitcher()`：右上角工具位最左的「九宫格」应用切换器，列表来自 portal `/api/apps`，含「回到门户」；高亮当前站点，Esc / 点击外部关闭，60s 缓存。
- 新增 `sync.sh`：vendoring 的唯一来源。`sh sync.sh <dest> [tag|--local]`，写 `VENDORED.md`。各项目原有的 `update-design.sh` 应改为调用它。
- `components.css` 新增 `.app-switcher*` 样式。
- 新增本文件。

## v0.6.2 及更早

按 tag 看提交说明：v0.1.0 tokens + 玻璃层 + DotField → v0.1.1 光晕渐变修复 → v0.2.0 主题→配色→明暗三层 → v0.3.0 明暗模式模块 → v0.4.0 背景参数面板 + 右上角工具位 → v0.5.0 面板内版本检测 → v0.6.x React Bits 接入与 DotField 出处补记。

- v0.4.0 破坏性变更：`.scheme-toggle` 不再自带 fixed 定位——定位归 `.corner-tools`，按钮长相归 `.corner-tool`。走 `mountSchemeToggle()` 的项目无需改动；手写 `<button class="scheme-toggle">` 的静态页要改成 `class="corner-tool scheme-toggle"` 并套一层 `.corner-tools`。
