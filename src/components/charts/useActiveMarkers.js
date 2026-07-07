import { useChart } from './LineChart';

// Returns markers that are active at the currently hovered data point
export function useActiveMarkers(markers = []) {
  const ctx = useChart();
  if (!ctx || ctx.hoveredIndex === null || !ctx.data[ctx.hoveredIndex]) return [];
  const activeDate = ctx.data[ctx.hoveredIndex][ctx.xDataKey];
  return markers.filter((m) => {
    if (activeDate instanceof Date && m.date instanceof Date) {
      return activeDate.toDateString() === m.date.toDateString();
    }
    return String(activeDate) === String(m.date);
  });
}
