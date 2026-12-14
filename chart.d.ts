export type ChartLocale = "zh" | "ja" | "en";
/** 系列语义色：inc → --inc，exp → --exp，idle → --text-dim；缺省按 --chart-1…6 依次取 */
export type ChartTone = "inc" | "exp" | "idle";

export interface ChartSeries {
  name: string;
  /** 与 categories 一一对应；缺的、非数字按 0 计 */
  values: ReadonlyArray<number | null | undefined>;
  tone?: ChartTone;
}

export interface ChartLine {
  name: string;
  /** 与 categories 一一对应；null / 非数字处折线断开 */
  values: ReadonlyArray<number | null | undefined>;
  /** 缺省 accent 色 */
  tone?: ChartTone;
}

export interface ChartLabels {
  /** 整个图表的读屏名（缺省「柱状图」；可用 label 选项单独覆盖） */
  chart: string;
  /** 堆叠时读数卡与读屏里的「合计」 */
  total: string;
  /** 未选中时读数卡里的提示 */
  hint: string;
  /** 没有列时的提示 */
  empty: string;
  /** 列名与数值之间（读屏文字） */
  sep: string;
  /** 各系列数值之间（读屏文字） */
  join: string;
}

export interface ColumnChartOptions {
  /** 列名（横轴文字、读数卡标题） */
  categories: ReadonlyArray<string>;
  series: ReadonlyArray<ChartSeries>;
  /** 堆叠；缺省 false（分组并排） */
  stacked?: boolean;
  /** 叠一条折线 */
  line?: ChartLine | null;
  /** 读数与读屏用的数值格式；缺省本地化千分位 */
  format?: (value: number) => string;
  /** 纵轴刻度格式；缺省紧凑写法（如「8.6万」） */
  formatAxis?: (value: number) => string;
  /** 初始选中列；缺省 null */
  selected?: number | null;
  /** 用户选中 / 取消（Esc）时调用；update() / select() 不触发 */
  onSelect?: (index: number | null) => void;
  /** 读数卡操作槽的内容（只在选中列的读数上显示），如 a.link「看这个周期」；也可以不给、自己往 handle.actionsSlot 里渲染 */
  actions?: (index: number) => Node | Node[] | string | null;
  /** 图本身的高（px，不含读数卡）；缺省 200 */
  height?: number;
  /** 整个图表的读屏名；缺省取容器原有的 aria-label，再缺省「柱状图」 */
  label?: string;
  /** 未选中时读数卡里的提示；"" = 未选中时不显示读数卡 */
  hint?: string;
  /** 缺省 "zh" */
  locale?: ChartLocale;
  labels?: Partial<ChartLabels>;
}

export interface ColumnChartHandle {
  /** 当前选中列，未选中为 null */
  readonly selected: number | null;
  /** 读数卡的操作槽元素（.chart-readout-actions），给 React portal 等框架渲染用 */
  readonly actionsSlot: HTMLElement;
  /** 合并选项并重绘（无入场动画，不触发 onSelect）；列数变少时越界的选中自动取消 */
  update(partial: Partial<ColumnChartOptions>): void;
  /** 程序选中（null 取消），并滚到该列；不触发 onSelect */
  select(index: number | null): void;
  /** 卸载：断开观察与监听，恢复容器原有内容与属性 */
  destroy(): void;
}

/** 「好看」的刻度（包含 0，步长 1 / 2 / 2.5 / 5 × 10^n）。纯函数 */
export function niceScale(lo: number, hi: number, count?: number): { min: number; max: number; step: number; ticks: number[] };

/** 挂一张可点读数的柱状图（分组 / 堆叠 + 可选折线）。同一容器上已挂的图表会先被卸掉 */
export function mountColumnChart(el: HTMLElement, options: ColumnChartOptions): ColumnChartHandle;
