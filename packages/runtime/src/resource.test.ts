import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createResource, type ResourceActions, type ResourceReturn } from './resource';
import { createEffect, createRoot, createSignal } from './signal';

const disposers: (() => void)[] = [];

function mount<T>(fn: () => T): { value: T; dispose: () => void } {
  let dispose = () => {};
  const value = createRoot((d) => {
    dispose = d;
    return fn();
  });
  disposers.push(dispose);
  return { value, dispose };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (err: unknown) => void;
  const promise = new Promise<T>((a, b) => {
    resolve = a;
    reject = b;
  });
  return { promise, resolve, reject };
}

const settle = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(async () => {
  for (const dispose of disposers.splice(0)) dispose();
  await settle();
  vi.useRealTimers();
});

describe('createResource', () => {
  it('loads, follows its source and keeps the old value meanwhile', async () => {
    const [id, setId] = createSignal(1);
    const { value } = mount(() => createResource(() => id(), async (n) => `user-${n}`));
    const [user] = value;
    await Promise.resolve();
    expect(user.loading).toBe(true);
    expect(user()).toBeUndefined();
    await settle();
    expect([user(), user.state, user.loading]).toEqual(['user-1', 'ready', false]);
    setId(2);
    await settle();
    expect(user()).toBe('user-2');
  });

  it('ignores the answer of an older request', async () => {
    const calls: Record<number, ReturnType<typeof deferred<string>>> = { 1: deferred(), 2: deferred() };
    const [id, setId] = createSignal(1);
    const { value } = mount(() => createResource(() => id(), (n) => calls[n]!.promise));
    await settle();
    setId(2);
    await settle();
    calls[2]!.resolve('new');
    await settle();
    calls[1]!.resolve('old');
    await settle();
    expect(value[0]()).toBe('new');
  });

  it('reports an error, then recovers on refetch as refreshing', async () => {
    let fail = true;
    const { value } = mount(() =>
      createResource('a', async () => {
        if (fail) throw new Error('down');
        return 'up';
      }),
    );
    const [data, { refetch }] = value;
    await settle();
    expect(data.state).toBe('error');
    expect((data.error as Error).message).toBe('down');
    fail = false;
    const states: string[] = [];
    mount(() => createEffect(() => void states.push(data.state)));
    refetch();
    await settle();
    expect(states).toContain('refreshing');
    expect([data(), data.error, data.state]).toEqual(['up', undefined, 'ready']);
  });

  it('aborts the request when its owner goes away', async () => {
    let signal: AbortSignal | undefined;
    const { dispose } = mount(() =>
      createResource('a', (_s, opts) => {
        signal = opts!.signal;
        return new Promise<string>(() => {});
      }),
    );
    await settle();
    expect(signal!.aborted).toBe(false);
    dispose();
    await settle();
    expect(signal!.aborted).toBe(true);
  });
});

describe('initialData', () => {
  it('starts ready and only fetches for a new source or a refetch', async () => {
    const [id, setId] = createSignal(1);
    const fetcher = vi.fn(async (n: number) => `user-${n}`);
    const { value } = mount(() => createResource(() => id(), fetcher, { initialData: 'server' }));
    const [user] = value;
    expect([user(), user.loading, user.state]).toEqual(['server', false, 'ready']);
    await settle();
    expect(fetcher).not.toHaveBeenCalled();
    setId(2);
    await settle();
    expect(user()).toBe('user-2');
  });
});

describe('retry', () => {
  it('backs off and gives up after the count', async () => {
    const fetcher = vi.fn(async (): Promise<string> => {
      throw new Error('down');
    });
    const { value } = mount(() => createResource('a', fetcher, { retry: { count: 2, delay: 100 } }));
    await settle();
    expect(fetcher).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(100);
    expect(fetcher).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(199);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(value[0].loading).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetcher).toHaveBeenCalledTimes(3);
    expect(value[0].state).toBe('error');
  });

  it('stops when `when` says no, and when the owner goes away', async () => {
    const no = vi.fn(async (): Promise<string> => {
      throw new Error('404');
    });
    mount(() => createResource('a', no, { retry: { count: 5, delay: 10, when: () => false } }));
    const gone = vi.fn(async (): Promise<string> => {
      throw new Error('down');
    });
    const { dispose } = mount(() => createResource('b', gone, { retry: { count: 5, delay: 10 } }));
    await settle();
    dispose();
    await vi.advanceTimersByTimeAsync(1000);
    expect(no).toHaveBeenCalledTimes(1);
    expect(gone).toHaveBeenCalledTimes(1);
  });
});

describe('background refetch', () => {
  it('runs on focus, reconnect and a timer without going back to loading', async () => {
    let n = 0;
    const { value, dispose } = mount(() =>
      createResource('a', async () => ++n, { refetchOnFocus: true, refetchOnReconnect: true, refetchInterval: 1000 }),
    );
    const [data] = value;
    await settle();
    expect(data()).toBe(1);
    const loading: boolean[] = [];
    mount(() => createEffect(() => void loading.push(data.loading)));
    window.dispatchEvent(new Event('focus'));
    document.dispatchEvent(new Event('visibilitychange'));
    await settle();
    expect(data()).toBe(2);
    window.dispatchEvent(new Event('online'));
    await settle();
    expect(data()).toBe(3);
    await vi.advanceTimersByTimeAsync(1000);
    expect(data()).toBe(4);
    expect(loading).toEqual([false]);
    dispose();
    window.dispatchEvent(new Event('focus'));
    await vi.advanceTimersByTimeAsync(5000);
    expect(n).toBe(4);
  });
});

describe('shared keys', () => {
  it('sends one request and shares results, refetches and mutations', async () => {
    let n = 0;
    const fetcher = vi.fn(async (id: number) => `${id}:${++n}`);
    const make = () => createResource(7, fetcher, { key: 'user' });
    const a = mount(make);
    const b = mount(make);
    await settle();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect([a.value[0](), b.value[0]()]).toEqual(['7:1', '7:1']);
    const late = mount(make);
    await settle();
    expect(late.value[0]()).toBe('7:1');
    expect(fetcher).toHaveBeenCalledTimes(1);
    b.value[1].refetch();
    await settle();
    expect([a.value[0](), late.value[0]()]).toEqual(['7:2', '7:2']);
    a.value[1].mutate(() => 'local');
    await settle();
    expect(b.value[0]()).toBe('local');
  });

  it('keeps sources apart and forgets data nobody uses', async () => {
    const fetcher = vi.fn(async (id: number) => id);
    const one = mount(() => createResource(1, fetcher, { key: 'n' }));
    const two = mount(() => createResource(2, fetcher, { key: 'n' }));
    await settle();
    expect([one.value[0](), two.value[0]()]).toEqual([1, 2]);
    one.dispose();
    await settle();
    mount(() => createResource(1, fetcher, { key: 'n' }));
    await settle();
    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('keeps the request alive while one component still needs it', async () => {
    const answer = deferred<string>();
    let signal: AbortSignal | undefined;
    const make = () =>
      createResource(
        'x',
        (_s, opts) => {
          signal ??= opts!.signal;
          return answer.promise;
        },
        { key: 'keep' },
      );
    const a = mount(make);
    const b = mount(make);
    await settle();
    a.dispose();
    await settle();
    expect(signal!.aborted).toBe(false);
    answer.resolve('done');
    await settle();
    expect(b.value[0]()).toBe('done');
  });
});

describe('optimistic mutate', () => {
  const list = (): { value: [ResourceReturn<string[], string[]>, ResourceActions<string[]>] } =>
    mount(() => createResource('a', async () => ['server'], { initialData: ['a'] }));

  it('shows the change at once and keeps it when the save works', async () => {
    const [items, { mutate }] = list().value;
    const save = deferred<void>();
    const done = mutate((prev) => [...prev!, 'b'], () => save.promise);
    expect(items()).toEqual(['a', 'b']);
    save.resolve();
    await done;
    expect(items()).toEqual(['a', 'b']);
  });

  it('rolls back only the change that failed', async () => {
    const [items, { mutate }] = list().value;
    const first = deferred<void>();
    const second = deferred<void>();
    const failed = expect(mutate((prev) => [...prev!, 'b'], () => first.promise)).rejects.toThrow('no');
    const saved = mutate((prev) => [...prev!, 'c'], () => second.promise);
    expect(items()).toEqual(['a', 'b', 'c']);
    first.reject(new Error('no'));
    await failed;
    expect(items()).toEqual(['a', 'c']);
    second.resolve();
    await saved;
    expect(items()).toEqual(['a', 'c']);
  });

  it('holds a refetch until the save is finished', async () => {
    const fetcher = vi.fn(async () => ['a', 'b']);
    const { value } = mount(() => createResource('a', fetcher, { initialData: ['a'] }));
    const [items, { mutate, refetch }] = value;
    await settle();
    const save = deferred<void>();
    const done = mutate((prev) => [...prev!, 'b'], () => save.promise);
    refetch();
    await settle();
    expect(fetcher).not.toHaveBeenCalled();
    save.resolve();
    await done;
    await settle();
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(items()).toEqual(['a', 'b']);
  });

  it('restarts a load it interrupted and drops a failed change with no data', async () => {
    const answer = deferred<string[]>();
    const fetcher = vi.fn(() => answer.promise);
    const { value } = mount(() => createResource<string[], string>('a', fetcher));
    const [items, { mutate }] = value;
    const save = deferred<void>();
    const failed = expect(mutate(() => ['draft'], () => save.promise)).rejects.toThrow('no');
    expect(items()).toEqual(['draft']);
    save.reject(new Error('no'));
    await failed;
    expect(items()).toBeUndefined();
    await settle();
    expect(fetcher).toHaveBeenCalledTimes(2);
    answer.resolve(['server']);
    await settle();
    expect(items()).toEqual(['server']);
  });
});
