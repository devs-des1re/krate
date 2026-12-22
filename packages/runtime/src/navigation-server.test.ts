// @vitest-environment node
import { AsyncLocalStorage } from 'node:async_hooks';
import { describe, expect, it } from 'vitest';
import { useParams, usePathname } from './navigation-server.js';
import type { RequestContext } from './request-context.js';

const KEY = Symbol.for('krate.request.store');
const globals = globalThis as Record<symbol, unknown>;
const store = (globals[KEY] ??= new AsyncLocalStorage<RequestContext>()) as AsyncLocalStorage<RequestContext>;

function request(url: string, route: string | undefined, params: Record<string, string>): RequestContext {
  return { url, route, method: 'GET', headers: new Headers(), cookies: new Map(), params, searchParams: {} };
}

describe('router hooks while a request renders', () => {
  it('read the params of the route when the request has its real URL', () => {
    store.run(request('/users/1/?tab=a', '/users/[id]', { id: '1' }), () => {
      expect(useParams()).toEqual({ id: '1' });
      expect(usePathname()).toBe('/users/1');
    });
  });

  it('split and decode a catch-all param', () => {
    store.run(request('/files/a%20b/c', '/files/[...path]', { path: 'a%20b/c' }), () => {
      expect(useParams()).toEqual({ path: ['a b', 'c'] });
    });
    store.run(request('/files', '/files/[[...path]]', { path: '' }), () => {
      expect(useParams()).toEqual({});
    });
  });

  it('read a request whose URL is the route pattern', () => {
    store.run(request('/users/[id]', undefined, { id: '1' }), () => {
      expect(useParams()).toEqual({ id: '1' });
      expect(usePathname()).toBe('/users/1');
    });
  });
});
