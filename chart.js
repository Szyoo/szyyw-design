/* ============================================================
   @szyyw/design · chart.js（v0.35.0）
   可点读数的柱状图：点一列先选中、在下方读数卡里看数值，读数卡上再放应用自己的操作（例如「看这个周期」）——
   手机上点一下不会直接跳走。分组 / 堆叠柱 + 可选折线；颜色全走 token，换明暗与配色即时生效。

     import { mountColumnChart } from "@szyyw/design/chart";
     const chart = mountColumnChart(el, {
       categories: ["9 月", "10 月", "11 月"],
       series: [{ name: "支出", values: [52000, 61000, 48000], tone: "exp" }, { name: "收入", values: [80000, 80000, 82000], tone: "inc" }],
       format: (v) => `¥${v.toLocaleString()}`,
       onSelect: (i) => { … },                                   // 用户选中 / 取消（Esc）时调用；i 为 null 表示取消
       actions: (i) => { const a = document.createElement("a"); a.className = "link"; a.href = `?p=${i}`; a.textContent = "看这个周期"; return a; }
     });
     chart.update({ series: [...] });   // 数据变了：重绘（不触发 onSelect）
     chart.select(2);                   // 程序选中（不触发 onSelect）
     chart.destroy();

   选项：
     categories（列名）/ series [{ name, values, tone? }]（tone："inc" | "exp" | "idle"，缺省按 --chart-1…6 依次取色）
     stacked false（堆叠；缺省分组并排）/ line { name, values, tone? }（叠一条折线，缺省 accent 色；值为 null 处断开）
     format(v)（读数与读屏用，缺省本地化千分位）/ formatAxis(v)（纵轴刻度，缺省紧凑写法，如「8.6万」）
     selected null / onSelect(i | null) / actions(i) → Node | Node[] | string | null（读数卡操作槽，只在选中列的读数上显示）
     height 200（图本身的高，不含读数卡）/ label（整个图表的读屏名；缺省取容器原有的 aria-label）/ hint（未选中时读数卡里的提示；"" = 不显示读数卡）
     locale "zh" | "ja" | "en"（缺省 "zh"）/ labels：覆盖任意文案
   交互：点按 / 点击一列只选中它（不跳转）；精确指针悬停时预览读数；每列整格都是点按区，宽度不小于 --h-touch，
     放不下时图表横向滚动（纵轴固定在左侧），首次渲染滚到选中列或最右。
   键盘：图表本身可聚焦，← → 切换列，Home / End 首尾，Esc 取消选中。读屏：role="group"，每列一个 role="img" + aria-label
     （「11 月：支出 ¥X，收入 ¥Y」），选中变化经 aria-live="polite" 播报。
   入场时柱子从 0 长到位（--dur-enter），reduced-motion 下直接到位。
   同一容器重复挂载时先卸掉旧的；destroy() 恢复容器原有内容与属性。
   公开类：.chart、.chart-readout、.chart-readout-actions；其余 .chart-* 是内部结构。模块顶层不碰 DOM。
   ============================================================ */

const SVG_NS = "http://www.w3.org/2000/svg";

const TEXTS = {
  zh: { chart: "柱状图", total: "合计", hint: "点一列看明细", empty: "没有数据", sep: "：", join: "，" },
  ja: { chart: "棒グラフ", total: "合計", hint: "列をタップすると内訳を表示", empty: "データなし", sep: "：", join: "、" },
  en: { chart: "Column chart", total: "Total", hint: "Tap a column for details", empty: "No data", sep: ": ", join: ", " }
};

const LOCALE_TAGS = { zh: "zh-CN", ja: "ja-JP", en: "en-US" };

const TONES = { inc: "var(--inc)", exp: "var(--exp)", idle: "var(--text-dim)" };

const DEFAULTS = {
  categories: [], series: [], stacked: false, line: null,
  format: undefined, formatAxis: undefined,
  selected: null, onSelect: undefined, actions: undefined,
  height: 200, label: undefined, hint: undefined,
  locale: "zh", labels: undefined
};

/** 纵轴上下留白、横轴文字带高、刻度文字与图的间距（px） */
const PAD_TOP = 8;
const X_LABEL_H = 22;
const AXIS_GAP = 8;

const textsFor = (locale, labels) => ({ ...(TEXTS[locale] ?? TEXTS.zh), ...(labels ?? {}) });

/**
 * 「好看」的刻度：包含 0，步长取 1 / 2 / 2.5 / 5 × 10^n。纯函数，可单测。
 * @returns {{ min: number, max: number, step: number, ticks: number[] }}
 */
export function niceScale(lo, hi, count = 4) {
  let a = Math.min(0, Number.isFinite(lo) ? lo : 0);
  let b = Math.max(0, Number.isFinite(hi) ? hi : 0);
  if (a === b) b = a + 1;
  const raw = (b - a) / Math.max(1, count);
  const p = 10 ** Math.floor(Math.log10(raw));
  const f = raw / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p;
  const min = Math.floor(a / step) * step;
  const max = Math.ceil(b / step) * step;
  const ticks = [];
  for (let v = min; v <= max + step / 2; v += step) ticks.push(Math.abs(v) < step / 1e6 ? 0 : Number(v.toPrecision(12)));
  return { min, max, step, ticks };
}

function svg(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) el.setAttribute(k, String(v));
  return el;
}

function div(className, text) {
  const el = document.createElement("div");
  el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

let measureCtx = null;
function measure(text, font, fontSize) {
  if (measureCtx === null) {
    try { measureCtx = document.createElement("canvas").getContext("2d") || false; } catch { measureCtx = false; }
  }
  if (!measureCtx) return String(text).length * fontSize * 0.62;
  measureCtx.font = font;
  return measureCtx.measureText(String(text)).width;
}

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/** 同一容器上已挂的图表：重复挂载时先卸掉旧的，不叠两套结构与监听 */
const mounted = new WeakMap();

/**
 * 挂一张柱状图。
 * @param {HTMLElement} el 容器（空元素；挂载后加 .chart，内容由本模块管理）
 * @param {object} options 见文件头
 */
export function mountColumnChart(el, options = {}) {
  mounted.get(el)?.destroy();
  let opts = { ...DEFAULTS, ...options };
  let t = textsFor(opts.locale, opts.labels);
  let selected = null;
  let hover = null;
  let lastWidth = -1;
  let entered = false;
  let scrolledIn = false; // 首次有实际宽度后滚到选中列 / 最右（挂载时容器可能还在隐藏的弹层里）
  let actionsFor = null; // 操作槽当前填的是哪一列
  let geom = null; // 最近一次渲染的几何信息（列宽等）

  const hoverMQ = typeof matchMedia === "function" ? matchMedia("(hover: hover)") : null;

  // ---- 容器与固定子结构 ----
  const original = [...el.childNodes];
  const addedClass = !el.classList.contains("chart");
  const prevAttrs = Object.fromEntries(["role", "tabindex", "aria-label"].map((k) => [k, el.getAttribute(k)]));
  el.classList.add("chart");
  el.setAttribute("role", "group");
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");

  const frame = div("chart-frame");
  const axis = svg("svg", { class: "chart-axis", "aria-hidden": "true", focusable: "false" });
  const scroller = div("chart-scroll");
  const plot = svg("svg", { class: "chart-plot", focusable: "false" });
  scroller.append(plot);
  frame.append(axis, scroller);
  const readout = div("chart-readout");
  const actionsSlot = div("chart-readout-actions");
  const live = document.createElement("span");
  live.className = "chart-live";
  live.setAttribute("aria-live", "polite");
  el.replaceChildren(frame, readout, live);

  // ---- 取值与文字 ----
  const n = () => opts.categories.length;
  const localeTag = () => LOCALE_TAGS[opts.locale] ?? LOCALE_TAGS.zh;
  const fmt = (v) => (opts.format ? opts.format(v) : new Intl.NumberFormat(localeTag()).format(v));
  const fmtAxis = (v) => (opts.formatAxis
    ? opts.formatAxis(v)
    : new Intl.NumberFormat(localeTag(), { notation: "compact", maximumFractionDigits: 1 }).format(v));
  const seriesColor = (s, idx) => TONES[s.tone] ?? `var(--chart-${(idx % 6) + 1})`;
  const lineColor = () => TONES[opts.line?.tone] ?? "var(--accent)";
  const showTotal = () => opts.stacked && opts.series.length > 1;
  const total = (i) => opts.series.reduce((sum, s) => sum + num(s.values?.[i]), 0);
  const valid = (i) => (Number.isInteger(i) && i >= 0 && i < n() ? i : null);

  function columnLabel(i) {
    const parts = opts.series.map((s) => `${s.name} ${fmt(num(s.values?.[i]))}`);
    if (showTotal()) parts.push(`${t.total} ${fmt(total(i))}`);
    const lv = opts.line?.values?.[i];
    if (opts.line && typeof lv === "number" && Number.isFinite(lv)) parts.push(`${opts.line.name} ${fmt(lv)}`);
    return `${opts.categories[i]}${t.sep}${parts.join(t.join)}`;
  }

  // ---- 渲染 ----
  function render({ enter = false } = {}) {
    const cs = getComputedStyle(el);
    const fontSize = parseFloat(cs.getPropertyValue("--fs-xs")) || 11;
    const font = `${fontSize}px ${cs.fontFamily}`;
    const touch = parseFloat(cs.getPropertyValue("--h-touch")) || 40;
    const H = Math.max(80, Number(opts.height) || DEFAULTS.height);
    const count = n();

    el.setAttribute("aria-label", opts.label ?? prevAttrs["aria-label"] ?? t.chart);
    axis.replaceChildren();
    plot.replaceChildren();

    // 值域：堆叠按每列正负分别累加，分组取单值；折线也算进去
    let lo = 0, hi = 0;
    for (let i = 0; i < count; i++) {
      if (opts.stacked) {
        let pos = 0, neg = 0;
        for (const s of opts.series) { const v = num(s.values?.[i]); if (v >= 0) pos += v; else neg += v; }
        hi = Math.max(hi, pos); lo = Math.min(lo, neg);
      } else {
        for (const s of opts.series) { const v = num(s.values?.[i]); hi = Math.max(hi, v); lo = Math.min(lo, v); }
      }
      const lv = opts.line?.values?.[i];
      if (typeof lv === "number" && Number.isFinite(lv)) { hi = Math.max(hi, lv); lo = Math.min(lo, lv); }
    }
    const scale = niceScale(lo, hi, 4);
    const tickText = scale.ticks.map((v) => fmtAxis(v));
    const axisW = Math.ceil(Math.max(0, ...tickText.map((s) => measure(s, font, fontSize)))) + AXIS_GAP;
    const avail = Math.max(0, frame.clientWidth - axisW);
    const bw = count ? Math.max(touch, avail / count) : 0;
    const plotW = Math.max(avail, bw * count);
    const plotH = H - PAD_TOP - X_LABEL_H;
    const y = (v) => PAD_TOP + ((scale.max - v) / (scale.max - scale.min)) * plotH;
    const y0 = y(0);
    geom = { bw, count };
    lastWidth = el.clientWidth;

    // 纵轴（固定在左侧，不随横滚）
    axis.setAttribute("width", String(axisW));
    axis.setAttribute("height", String(H));
    axis.setAttribute("viewBox", `0 0 ${axisW} ${H}`);
    scale.ticks.forEach((v, k) => {
      const txt = svg("text", { x: axisW - AXIS_GAP, y: y(v), "text-anchor": "end", "dominant-baseline": "middle" });
      txt.textContent = tickText[k];
      axis.append(txt);
    });

    plot.setAttribute("width", String(plotW));
    plot.setAttribute("height", String(H));
    plot.setAttribute("viewBox", `0 0 ${plotW} ${H}`);

    // 网格与零线
    const grid = svg("g", { "aria-hidden": "true" });
    for (const v of scale.ticks) {
      const yy = Math.round(y(v)) + 0.5;
      grid.append(svg("line", { class: v === 0 && scale.min < 0 ? "chart-zero" : "chart-grid", x1: 0, x2: plotW, y1: yy, y2: yy }));
    }
    plot.append(grid);

    if (!count) { renderReadout(); return; }

    // 列底衬 + 横轴文字（文字太挤时隔几列标一个，最后一列总是标）
    const labelW = Math.max(...opts.categories.map((c) => measure(c, font, fontSize)));
    const step = Math.max(1, Math.ceil((labelW + 8) / bw));
    const cols = svg("g", { "aria-hidden": "true" });
    for (let i = 0; i < count; i++) {
      const g = svg("g", { class: "chart-col", "data-col": i });
      g.append(svg("rect", { class: "chart-band", x: i * bw + 2, y: 2, width: Math.max(0, bw - 4), height: H - 4, rx: 6 }));
      if ((count - 1 - i) % step === 0) {
        // 首尾两列的文字比列宽时贴边对齐，不被裁掉
        const cx = i * bw + bw / 2;
        const w = measure(opts.categories[i], font, fontSize);
        const [x, anchor] = cx + w / 2 > plotW - 2 ? [plotW - 2, "end"] : cx - w / 2 < 2 ? [2, "start"] : [cx, "middle"];
        const txt = svg("text", { class: "chart-x", x, y: H - X_LABEL_H / 2 + 1, "text-anchor": anchor, "dominant-baseline": "middle" });
        txt.textContent = opts.categories[i];
        g.append(txt);
      }
      cols.append(g);
    }
    plot.append(cols);

    // 柱子：整组以零线为原点纵向缩放入场
    const bars = svg("g", { class: "chart-bars", "aria-hidden": "true", style: `transform-origin: 0px ${y0}px` });
    const k = opts.series.length;
    const gap = 2;
    const groupW = opts.stacked ? Math.min(bw * 0.56, 32) : Math.min(bw * 0.7, k * 24 + (k - 1) * gap);
    const barW = opts.stacked ? groupW : (groupW - gap * (k - 1)) / Math.max(1, k);
    const rect = (x, from, to, color, rounded) => {
      let top = Math.min(y(from), y(to));
      let h = Math.abs(y(from) - y(to));
      if (from !== to && h < 1) { h = 1; if (to > from) top = y(from) - 1; }
      if (!h) return null;
      return svg("rect", { class: "chart-bar", x, y: top, width: Math.max(1, barW), height: h, rx: rounded ? Math.min(2, barW / 2) : 0, style: `--c: ${color}` });
    };
    for (let i = 0; i < count; i++) {
      const cx = i * bw + bw / 2;
      if (opts.stacked) {
        let pos = 0, neg = 0;
        opts.series.forEach((s, si) => {
          const v = num(s.values?.[i]);
          const r = v >= 0 ? rect(cx - barW / 2, pos, (pos += v), seriesColor(s, si), false)
            : rect(cx - barW / 2, neg, (neg += v), seriesColor(s, si), false);
          if (r) bars.append(r);
        });
      } else {
        opts.series.forEach((s, si) => {
          const r = rect(cx - groupW / 2 + si * (barW + gap), 0, num(s.values?.[i]), seriesColor(s, si), true);
          if (r) bars.append(r);
        });
      }
    }
    // 折线（null 处断开）
    if (opts.line) {
      let d = "";
      let open = false;
      const lineG = svg("g", { style: `--c: ${lineColor()}` });
      for (let i = 0; i < count; i++) {
        const v = opts.line.values?.[i];
        if (typeof v !== "number" || !Number.isFinite(v)) { open = false; continue; }
        const px = i * bw + bw / 2, py = y(v);
        d += `${open ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
        open = true;
        lineG.append(svg("circle", { class: "chart-dot", cx: px, cy: py, r: 2.5 }));
      }
      if (d) lineG.prepend(svg("path", { class: "chart-line", d }));
      bars.append(lineG);
    }
    if (enter) {
      bars.classList.add("is-entering");
      bars.addEventListener("animationend", () => bars.classList.remove("is-entering"), { once: true });
    }
    plot.append(bars);

    // 点按区：每列整格（含横轴文字带）
    const hits = svg("g");
    for (let i = 0; i < count; i++) {
      hits.append(svg("rect", { class: "chart-hit", "data-i": i, x: i * bw, y: 0, width: bw, height: H, role: "img", "aria-label": columnLabel(i) }));
    }
    plot.append(hits);

    paintState();
    renderReadout();
    if (!scrolledIn && frame.clientWidth > 0) {
      scrolledIn = true;
      if (selected != null) scrollToColumn(selected);
      else scroller.scrollLeft = scroller.scrollWidth;
    }
  }

  function paintState() {
    for (const g of plot.querySelectorAll(".chart-col")) {
      const i = Number(g.getAttribute("data-col"));
      g.classList.toggle("is-selected", i === selected);
      g.classList.toggle("is-hover", i === hover && i !== selected);
    }
  }

  function fillActions() {
    if (actionsFor === selected) return;
    actionsFor = selected;
    if (!opts.actions) return; // 应用自己往 handle.actionsSlot 里渲染（如 React portal）时不清空
    actionsSlot.replaceChildren();
    if (selected == null) return;
    const out = opts.actions(selected);
    if (out == null) return;
    if (typeof out === "string") actionsSlot.textContent = out;
    else if (Array.isArray(out)) actionsSlot.append(...out);
    else actionsSlot.append(out);
  }

  function row(color, name, value, { line = false, isTotal = false } = {}) {
    const r = div(`chart-readout-row${isTotal ? " is-total" : ""}`);
    if (color) {
      const sw = document.createElement("span");
      sw.className = `chart-readout-swatch${line ? " is-line" : ""}`;
      sw.style.setProperty("--c", color);
      r.append(sw);
    }
    const nameEl = document.createElement("span");
    nameEl.className = "chart-readout-name";
    nameEl.textContent = name;
    const valueEl = document.createElement("span");
    valueEl.className = "chart-readout-value";
    valueEl.textContent = value;
    r.append(nameEl, valueEl);
    return r;
  }

  function renderReadout() {
    const i = hover ?? selected;
    const hint = opts.hint ?? t.hint;
    readout.removeAttribute("data-empty");
    if (!n()) {
      readout.hidden = false;
      readout.setAttribute("data-empty", "");
      readout.replaceChildren(t.empty);
      return;
    }
    if (i == null) {
      readout.hidden = !hint;
      readout.setAttribute("data-empty", "");
      readout.replaceChildren(hint || "");
      fillActions();
      return;
    }
    readout.hidden = false;
    const rows = div("chart-readout-rows");
    opts.series.forEach((s, si) => rows.append(row(seriesColor(s, si), s.name, fmt(num(s.values?.[i])))));
    if (showTotal()) rows.append(row(null, t.total, fmt(total(i)), { isTotal: true }));
    const lv = opts.line?.values?.[i];
    if (opts.line && typeof lv === "number" && Number.isFinite(lv)) rows.append(row(lineColor(), opts.line.name, fmt(lv), { line: true }));
    fillActions();
    actionsSlot.hidden = i !== selected;
    readout.replaceChildren(div("chart-readout-title", opts.categories[i]), rows, actionsSlot);
  }

  function scrollToColumn(i) {
    if (i == null || !geom) return;
    const x = i * geom.bw;
    if (x < scroller.scrollLeft) scroller.scrollLeft = x;
    else if (x + geom.bw > scroller.scrollLeft + scroller.clientWidth) scroller.scrollLeft = x + geom.bw - scroller.clientWidth;
  }

  function setSelected(i, fromUser) {
    const next = valid(i);
    if (next === selected) return;
    selected = next;
    paintState();
    renderReadout();
    live.textContent = selected == null ? "" : columnLabel(selected);
    if (fromUser) opts.onSelect?.(selected);
  }

  function setHover(i) {
    const next = valid(i);
    if (next === hover) return;
    hover = next;
    paintState();
    renderReadout();
  }

  // ---- 事件 ----
  const indexOf = (target) => {
    const hit = target instanceof Element ? target.closest("[data-i]") : null;
    return hit ? Number(hit.getAttribute("data-i")) : null;
  };
  const onClick = (e) => {
    const i = indexOf(e.target);
    if (i != null) setSelected(i, true);
  };
  const onOver = (e) => {
    if (e.pointerType !== "mouse" || (hoverMQ && !hoverMQ.matches)) return;
    setHover(indexOf(e.target));
  };
  const onLeave = () => setHover(null);
  const onKey = (e) => {
    // 只认图表本身聚焦时的按键：读数卡操作槽里的链接 / 按钮照常处理自己的 Home / End / Esc
    if (e.target !== el || e.altKey || e.ctrlKey || e.metaKey) return;
    const count = n();
    if (!count) return;
    let next;
    switch (e.key) {
      case "ArrowRight": next = selected == null ? 0 : Math.min(count - 1, selected + 1); break;
      case "ArrowLeft": next = selected == null ? count - 1 : Math.max(0, selected - 1); break;
      case "Home": next = 0; break;
      case "End": next = count - 1; break;
      case "Escape":
        if (selected == null) return;
        e.preventDefault();
        setSelected(null, true);
        return;
      default: return;
    }
    e.preventDefault();
    setHover(null);
    setSelected(next, true);
    scrollToColumn(next);
  };
  plot.addEventListener("click", onClick);
  plot.addEventListener("pointerover", onOver);
  plot.addEventListener("pointerleave", onLeave);
  el.addEventListener("keydown", onKey);

  let ro = null;
  if (typeof ResizeObserver !== "undefined") {
    ro = new ResizeObserver(() => { if (el.clientWidth !== lastWidth) render(); });
    ro.observe(el);
  }

  // ---- 首次渲染 ----
  selected = valid(opts.selected);
  render({ enter: !entered });
  entered = true;

  const handle = {
    get selected() { return selected; },
    get actionsSlot() { return actionsSlot; },
    update(partial = {}) {
      opts = { ...opts, ...partial };
      t = textsFor(opts.locale, opts.labels);
      if ("selected" in partial) selected = valid(partial.selected);
      else selected = valid(selected);
      hover = valid(hover);
      if ("actions" in partial || "categories" in partial || "selected" in partial) actionsFor = undefined;
      render();
    },
    select(i) {
      setSelected(i, false);
      scrollToColumn(selected);
    },
    destroy() {
      ro?.disconnect();
      plot.removeEventListener("click", onClick);
      plot.removeEventListener("pointerover", onOver);
      plot.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("keydown", onKey);
      if (mounted.get(el) === handle) mounted.delete(el);
      el.replaceChildren(...original);
      if (addedClass) el.classList.remove("chart");
      for (const [k, v] of Object.entries(prevAttrs)) {
        if (v == null) el.removeAttribute(k);
        else el.setAttribute(k, v);
      }
    }
  };
  mounted.set(el, handle);
  return handle;
}
