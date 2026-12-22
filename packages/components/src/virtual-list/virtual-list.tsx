import './virtual-list.css';
import { createSignal, onCleanup, onMount } from '@krate/runtime';
import { virtualRange } from './virtual-range';

export interface VirtualListProps<T = any> {
  items: T[];
  rowHeight: number;
  height: number;
  renderRow: (item: T, index: number) => any;
  getKey?: (item: T, index: number) => string | number;
  overscan?: number;
  label?: string;
  id?: string;
  class?: string;
  className?: string;
}

export function VirtualList<T>(props: VirtualListProps<T>) {
  var overscan = props.overscan === undefined ? 5 : props.overscan;
  var [top, setTop] = createSignal(0);
  var [view, setView] = createSignal(props.height);
  var root: HTMLElement | null = null;

  onMount(function () {
    if (!root) return;
    setTop(root.scrollTop);
    setView(root.clientHeight || props.height);
    if (typeof ResizeObserver === "undefined") return;
    var observer = new ResizeObserver(function () {
      if (root) setView(root.clientHeight);
    });
    observer.observe(root);
    onCleanup(function () {
      observer.disconnect();
    });
  });

  function rows(items: T[], scrollTop: number, viewHeight: number) {
    var range = virtualRange(scrollTop, viewHeight, props.rowHeight, items.length, overscan);
    return items.slice(range.start, range.end).map(function (item, i) {
      var index = range.start + i;
      return { item, index, total: items.length, key: props.getKey ? props.getKey(item, index) : index };
    });
  }

  return (
    <div
      class={"krate-virtual-list" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}
      id={props.id}
      role="list"
      aria-label={props.label}
      tabIndex={0}
      style={"height: " + props.height + "px"}
      ref={function (el: Element) { root = el as HTMLElement; }}
      onScroll={(e: Event) => setTop((e.currentTarget as HTMLElement).scrollTop)}
    >
      <div class="krate-virtual-list-space" role="presentation" style={"height: " + props.items.length * props.rowHeight + "px"}>
        {rows(props.items, top(), view()).map((row) => (
          <div
            key={row.key}
            class="krate-virtual-list-row"
            role="listitem"
            aria-setsize={row.total}
            aria-posinset={row.index + 1}
            style={"height: " + props.rowHeight + "px; top: " + row.index * props.rowHeight + "px"}
          >
            {props.renderRow(row.item, row.index)}
          </div>
        ))}
      </div>
    </div>
  );
}
