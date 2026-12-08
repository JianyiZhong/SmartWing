/**
 * 圆形表盘安全区计算。
 *
 * Wear OS 的窗口仍是方形，但可视区域是圆。内容矩形四角同时满足
 * (dx² + dy²) ≤ r² 时不会被裁切，因此水平/垂直分别留 17% / 13% 的内边距。
 */
export function roundMetrics(width: number, height: number) {
  const size = Math.min(width, height);
  return {
    size,
    horizontal: size * 0.17,
    vertical: size * 0.13,
  };
}
