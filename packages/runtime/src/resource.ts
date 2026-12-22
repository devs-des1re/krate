import { createSignal, createEffect, onCleanup } from './signal.js';

export interface ResourceReturn<T, I = undefined> {
  (): T | I;
  loading: boolean;
  error: unknown;
  state: 'unresolved' | 'loading' | 'ready' | 'error' | 'refreshing';
}

export interface ResourceActions<T> {
  mutate: {
    (fn: (prev: T | undefined) => T): void;
    (fn: (prev: T | undefined) => T, save: () => Promise<unknown>): Promise<void>;
  };
  refetch: () => void;
}

export interface ResourceRetry {
  count: number;
  delay?: number;
  maxDelay?: number;
  when?: (error: unknown) => boolean;
}

export interface ResourceOptions<T, S = void> {
  initialData?: T;
  key?: string | ((source: S) => string);
  retry?: number | ResourceRetry;
  refetchOnFocus?: boolean;
  refetchOnReconnect?: boolean;
  refetchInterval?: number;
}

type Update = (prev: any) => any;

interface Entry {
  key?: string;
  base: unknown;
  has: boolean;
  shown: boolean;
  loading: boolean;
  error: unknown;
  state: ResourceReturn<unknown>['state'];
  pending: Update[];
  run: Promise<void> | null;
  quiet: boolean;
  abort?: AbortController;
  resume: (() => void) | null;
  subs: Set<() => void>;
}

const shared = new Map<string, Entry>();

function newEntry(key: string | undefined, base: unknown, has: boolean): Entry {
  return { key, base, has, shown: has, loading: !has, error: undefined, state: has ? 'ready' : 'unresolved', pending: [], run: null, quiet: false, resume: null, subs: new Set() };
}

function emit(e: Entry): void {
  for (const sub of Array.from(e.subs)) sub();
}

function stop(e: Entry): void {
  e.abort?.abort();
  e.run = null;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
  });
}

function load(e: Entry, fetcher: (signal: AbortSignal) => Promise<unknown>, refresh: boolean, quiet: boolean): void {
  if (e.pending.length) {
    e.resume = () => load(e, fetcher, refresh, quiet);
    return;
  }
  stop(e);
  const abort = (e.abort = new AbortController());
  e.state = refresh ? 'refreshing' : 'loading';
  e.quiet = quiet;
  if (!quiet) {
    e.loading = true;
    e.error = undefined;
  }
  emit(e);
  const finish = (apply: () => void) => {
    if (abort.signal.aborted) return;
    apply();
    e.run = null;
    e.loading = false;
    emit(e);
  };
  e.run = fetcher(abort.signal).then(
    (value) =>
      finish(() => {
        e.base = value;
        e.has = e.shown = true;
        e.error = undefined;
        e.state = 'ready';
      }),
    (err) =>
      finish(() => {
        const aborted = err?.name === 'AbortError';
        if (!aborted) e.error = err;
        e.state = aborted ? (e.has ? 'ready' : 'unresolved') : 'error';
      }),
  );
}

// Bridge to the optional Suspense module (shipped as a separate bundle). When
// present, a resource read while loading suspends the Suspense boundary of the
// component that created it.
interface SuspenseHook {
  current(): unknown;
  suspend(boundary: unknown, promise: PromiseLike<unknown>): void;
}

function suspenseHook(): SuspenseHook | undefined {
  return (globalThis as { __krateSuspenseHook?: SuspenseHook }).__krateSuspenseHook;
}

type Fetcher<T, S> = (source: S, opts?: { signal?: AbortSignal }) => Promise<T>;

export function createResource<T, S = void>(
  source: (() => S) | S,
  fetcher: Fetcher<T, S>,
  options: ResourceOptions<T, S> & { initialData: T },
): [ResourceReturn<T, T>, ResourceActions<T>];
export function createResource<T, S = void>(
  source: (() => S) | S,
  fetcher: Fetcher<T, S>,
  options?: ResourceOptions<T, S>,
): [ResourceReturn<T>, ResourceActions<T>];
export function createResource<T, S = void>(
  source: (() => S) | S,
  fetcher: Fetcher<T, S>,
  options: ResourceOptions<T, S> = {},
): [ResourceReturn<T>, ResourceActions<T>] {
  const { key, initialData } = options;
  const retry: ResourceRetry = typeof options.retry === 'object' ? options.retry : { count: options.retry || 0 };
  const seeded = initialData !== undefined;
  const [data, setData] = createSignal<T | undefined>(initialData);
  const [loading, setLoading] = createSignal(!seeded);
  const [error, setError] = createSignal<unknown>(undefined);
  const [state, setState] = createSignal<ResourceReturn<T>['state']>(seeded ? 'ready' : 'unresolved');
  const [version, setVersion] = createSignal(0);

  const owner = suspenseHook()?.current() ?? null;
  let notified: Promise<void> | null = null;
  let entry: Entry = newEntry(undefined, initialData, seeded);
  let first = true;
  let src: S;

  const sync = () => {
    const e = entry;
    if (e.shown) setData(() => e.pending.reduce((value, fn) => fn(value), e.base) as T);
    setLoading(e.loading);
    setError(() => e.error);
    setState(e.state);
  };

  const start = (refresh: boolean, quiet: boolean) => {
    const from = src;
    load(
      entry,
      async (signal) => {
        for (let n = 0; ; n++) {
          try {
            return await fetcher(from, { signal });
          } catch (err: any) {
            if (n >= retry.count || err?.name === 'AbortError' || (retry.when && !retry.when(err))) throw err;
            await wait(Math.min((retry.delay ?? 1000) * 2 ** n, retry.maxDelay ?? 30000), signal);
            if (signal.aborted) throw err;
          }
        }
      },
      refresh,
      quiet,
    );
  };

  createEffect(() => {
    const next = typeof source === 'function' ? (source as () => S)() : source;
    const refresh = version() > 0;
    let reuse = first && seeded;
    if (key !== undefined && typeof window !== 'undefined') {
      const id = typeof key === 'function' ? key(next) : next === undefined ? key : key + ':' + JSON.stringify(next);
      if (entry.key !== id || shared.get(id) !== entry) {
        const known = shared.get(id);
        reuse = known ? known.has || !!known.run : reuse;
        entry = known || newEntry(id, first ? initialData : undefined, first && seeded);
        shared.set(id, entry);
      }
    } else if (!first && !Object.is(next, src)) {
      entry = newEntry(undefined, entry.base, entry.has);
    }
    first = false;
    src = next;
    const e = entry;
    e.subs.add(sync);
    if (reuse) sync();
    else start(refresh, false);
    onCleanup(() => {
      e.subs.delete(sync);
      queueMicrotask(() => {
        if (e.subs.size) return;
        stop(e);
        if (e.key !== undefined && shared.get(e.key) === e) shared.delete(e.key);
      });
    });
  });

  const { refetchInterval, refetchOnFocus, refetchOnReconnect } = options;
  if (typeof window !== 'undefined' && (refetchInterval || refetchOnFocus || refetchOnReconnect)) {
    createEffect(() => {
      const again = () => {
        if (!document.hidden && !entry.run) start(true, true);
      };
      const timer = refetchInterval ? setInterval(again, refetchInterval) : undefined;
      const on: [EventTarget, string][] = [];
      if (refetchOnFocus) on.push([window, 'focus'], [document, 'visibilitychange']);
      if (refetchOnReconnect) on.push([window, 'online']);
      for (const [target, type] of on) target.addEventListener(type, again);
      onCleanup(() => {
        clearInterval(timer);
        for (const [target, type] of on) target.removeEventListener(type, again);
      });
    });
  }

  // Note: use Object.defineProperties, NOT Object.assign, for these getters.
  // Object.assign evaluates source getters via [[Set]] and copies the *value*
  // as a plain data property, snapshotting state/loading/error once at creation
  // so they never track reactive updates. defineProperties installs live accessors.
  const resource = function (): T | undefined {
    const { run, quiet } = entry;
    if (owner && run && !quiet && notified !== run) {
      notified = run;
      suspenseHook()?.suspend(owner, run);
    }
    return data();
  } as ResourceReturn<T>;
  Object.defineProperties(resource, {
    loading: { get: () => loading() },
    error: { get: () => error() },
    state: { get: () => state() },
  });

  const save = async (fn: Update, commit: () => Promise<unknown>): Promise<void> => {
    const e = entry;
    e.pending.push(fn);
    e.shown = true;
    if (e.run) {
      const { quiet } = e;
      const refresh = e.state === 'refreshing';
      stop(e);
      e.loading = false;
      e.state = e.has ? 'ready' : 'unresolved';
      e.resume = () => {
        if (entry === e) start(refresh, quiet);
      };
    }
    emit(e);
    let done = false;
    try {
      await commit();
      done = true;
    } finally {
      e.pending.splice(e.pending.indexOf(fn), 1);
      if (done) {
        e.base = fn(e.base);
        e.has = true;
      }
      emit(e);
      const { resume } = e;
      if (resume && !e.pending.length) {
        e.resume = null;
        if (e.subs.size) resume();
      }
    }
  };

  const mutate = (fn: Update, commit?: () => Promise<unknown>): any => {
    if (commit) return save(fn, commit);
    entry.base = fn(entry.base);
    entry.has = entry.shown = true;
    if (entry.subs.size) emit(entry);
    else sync();
  };

  return [resource, { mutate, refetch: () => setVersion((v) => v + 1) }];
}
