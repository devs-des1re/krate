import './toast.css';

export interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'success' | 'destructive' | 'loading';
  /** Milliseconds before the toast dismisses itself; 0 keeps it until closed. Default 5000. */
  duration?: number;
  id?: string;
  action?: ToastAction;
}

export interface ToastAction {
  label: string;
  onClick: (e: MouseEvent) => void;
}

export interface ToastPromiseOptions<T> {
  loading: ToastOptions | string;
  success: ToastOptions | string | ((value: T) => ToastOptions | string);
  error: ToastOptions | string | ((error: unknown) => ToastOptions | string);
}

export interface ToastHandle {
  id: string;
  dismiss: () => void;
  update: (options: ToastOptions | string) => void;
}

interface Item {
  el: HTMLElement;
  options: ToastOptions;
  left: number;
  started: number;
  timer?: ReturnType<typeof setTimeout>;
}

const items = new Map<string, Item>();
let region: HTMLElement | undefined;
let hovered = false;
let limit = 3;
let seq = 0;

function viewport(): HTMLElement {
  if (!region) {
    region = document.createElement('div');
    region.className = 'krate-toaster';
    region.setAttribute('role', 'region');
    region.setAttribute('aria-label', 'Notifications');
    region.setAttribute('aria-live', 'polite');
    const hover = (e: Event) => {
      hovered = e.type === 'pointerenter';
      refresh();
    };
    region.addEventListener('pointerenter', hover);
    region.addEventListener('pointerleave', hover);
    region.addEventListener('focusin', refresh);
    region.addEventListener('focusout', () => queueMicrotask(refresh));
  }
  if (!region.isConnected) document.body.appendChild(region);
  return region;
}

function refresh(): void {
  if (!items.size) hovered = false;
  const paused = hovered || !!region?.contains(document.activeElement);
  let older = items.size - limit;
  for (const [id, item] of items) {
    item.el.hidden = older-- > 0;
    const run = !paused && !item.el.hidden && item.left > 0;
    if (run && !item.timer) {
      item.started = Date.now();
      item.timer = setTimeout(dismiss, item.left, id);
    } else if (!run && item.timer) {
      clearTimeout(item.timer);
      item.timer = undefined;
      item.left = Math.max(1, item.left - (Date.now() - item.started));
    }
  }
}

function dismiss(id: string): void {
  const item = items.get(id);
  if (!item) return;
  clearTimeout(item.timer);
  items.delete(id);
  item.el.remove();
  refresh();
}

function part(parent: HTMLElement, tag: string, name: string, text: string): HTMLElement {
  const el = document.createElement(tag);
  el.className = 'krate-toast-' + name;
  el.textContent = text;
  parent.appendChild(el);
  return el;
}

function show(id: string, options: ToastOptions): void {
  let item = items.get(id);
  if (!item) {
    const el = document.createElement('div');
    el.className = 'krate-toast';
    el.id = id;
    item = { el, options, left: 0, started: 0 };
    items.set(id, item);
  }
  clearTimeout(item.timer);
  item.timer = undefined;
  item.options = options;
  const loading = options.variant === 'loading';
  item.left = options.duration === undefined ? (loading ? 0 : 5000) : options.duration;

  const { el } = item;
  const focused = el.contains(document.activeElement);
  el.setAttribute('data-variant', options.variant || 'default');
  el.setAttribute('role', options.variant === 'destructive' ? 'alert' : 'status');
  el.textContent = '';
  if (loading) part(el, 'span', 'spinner', '').setAttribute('aria-hidden', 'true');
  const body = part(el, 'div', 'body', '');
  if (options.title) part(body, 'div', 'title', options.title);
  if (options.description) part(body, 'div', 'description', options.description);
  const { action } = options;
  if (action) {
    const button = part(el, 'button', 'action', action.label) as HTMLButtonElement;
    button.type = 'button';
    button.addEventListener('click', (e) => {
      action.onClick(e);
      if (!e.defaultPrevented) dismiss(id);
    });
  }
  const close = part(el, 'button', 'close', '\u00D7') as HTMLButtonElement;
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', () => dismiss(id));
  if (!el.isConnected) viewport().appendChild(el);
  if (focused) close.focus();
  refresh();
}

function normalize(options: ToastOptions | string): ToastOptions {
  return typeof options === 'string' ? { title: options } : options;
}

/**
 * Shows a toast with the same markup and styles as `<Toast>`. Client-only: it
 * throws a clear error during server rendering instead of silently doing
 * nothing.
 */
export function toast(options: ToastOptions | string): ToastHandle {
  if (typeof document === 'undefined') {
    throw new Error('toast() is client-only: call it from an event handler or onMount, not during server rendering');
  }
  const opts = normalize(options);
  const id = opts.id || 'krate-toast-' + ++seq;
  show(id, opts);
  return {
    id,
    dismiss: () => dismiss(id),
    update: (next) => {
      const item = items.get(id);
      if (item) show(id, { ...item.options, ...normalize(next) });
    },
  };
}

toast.dismiss = (id?: string): void => {
  for (const key of id === undefined ? Array.from(items.keys()) : [id]) dismiss(key);
};

toast.limit = (count: number): void => {
  limit = Math.max(1, count);
  refresh();
};

toast.promise = <T>(work: Promise<T> | (() => Promise<T>), messages: ToastPromiseOptions<T>): Promise<T> => {
  const promise = typeof work === 'function' ? work() : work;
  const { id } = toast({ variant: 'loading', ...normalize(messages.loading) });
  promise.then(
    (value) => {
      const { success } = messages;
      toast({ variant: 'success', ...normalize(typeof success === 'function' ? success(value) : success), id });
    },
    (err) => {
      const { error } = messages;
      toast({ variant: 'destructive', ...normalize(typeof error === 'function' ? error(err) : error), id });
    },
  );
  return promise;
};
