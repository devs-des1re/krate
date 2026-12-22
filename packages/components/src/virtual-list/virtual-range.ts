export interface VirtualRange {
  start: number;
  end: number;
}

export function virtualRange(scrollTop: number, viewHeight: number, rowHeight: number, count: number, overscan: number): VirtualRange {
  const first = Math.min(Math.max(0, Math.floor(scrollTop / rowHeight)), Math.max(0, count - 1));
  const last = Math.ceil((scrollTop + viewHeight) / rowHeight);
  return { start: Math.max(0, first - overscan), end: Math.min(count, Math.max(last, first) + overscan) };
}
