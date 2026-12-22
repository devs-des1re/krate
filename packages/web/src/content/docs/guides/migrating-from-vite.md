---
title: Migrating from Vite
order: 12
description: Move a Vite React app to Krate, with or without React Router.
---

# Migrating from Vite

A Vite React app and a Krate app hold the same components. What changes is
around them: `index.html`, `main.tsx` and the route table become files in
`src/pages`, and pages are rendered to HTML at build time instead of starting
from an empty `<div>`.

Components stay as they are. `useState`, `useEffect`, context, `className`, CSS
files, CSS Modules, image imports and `React.lazy` compile as written, and there
is no React runtime in the browser. See
[React Compatibility](/docs/guides/react-compatibility/) for the details.

## Concept mapping

| Vite | Krate |
|------|-------|
| `index.html` | `src/pages/_layout.tsx`: its `metadata` export for the title and icon, `<Head>` for other tags |
| `src/main.tsx`, `createRoot` | nothing: each file in `src/pages` is a page |
| `vite.config.ts` | `krate.config.ts` |
| `@vitejs/plugin-react`, `@tailwindcss/vite` | nothing: JSX and [Tailwind CSS](/docs/core-concepts/styling/#tailwind-css) are built in |
| `resolve.alias` | `paths` in `tsconfig.json` |
| `server.proxy` | [`devServer.proxy`](/docs/reference/config/#dev-server) |
| `base` | [`basePath`](/docs/reference/config/#base-path) |
| `import.meta.env.VITE_*` | unchanged with `envPrefix: ["VITE_"]` |
| `import.meta.env.MODE`, `DEV`, `PROD`, `BASE_URL` | unchanged |
| `import logo from "./logo.svg"`, `?url`, `?raw` | unchanged |
| `import.meta.glob` | not supported: import the modules by name, or read Markdown and data files as a [content collection](/docs/core-concepts/markdown/) |
| SVG as a component (`vite-plugin-svgr`) | `<Icon>` for icons, `<img src={logo} />`, or the markup in a component |
| `public/` | unchanged |
| Vitest | unchanged; see [Testing](/docs/guides/testing/) |

## Steps

1. **Install Krate and remove Vite.**

   ```sh
   npm install @krate/core @krate/runtime @krate/components preact
   npm install -D @krate/tsconfig
   npm uninstall vite @vitejs/plugin-react
   ```

   `preact` runs the libraries that call React hooks from their own code (React
   Router, TanStack Query, Zustand and so on). Leave it out if you use none.

2. **Change the scripts** in `package.json`:

   ```json
   {
     "scripts": {
       "dev": "krate dev",
       "build": "krate build",
       "start": "krate start"
     }
   }
   ```

3. **Replace the config.** Delete `vite.config.ts` and add `krate.config.ts`.
   Keep the parts you need:

   ```ts
   import { defineConfig } from "@krate/core";

   export default defineConfig({
     envPrefix: ["VITE_"],
     devServer: {
       proxy: { "/api": "http://localhost:8080" },
     },
   });
   ```

   Replace `tsconfig.json`, `tsconfig.app.json` and `tsconfig.node.json` with one
   file. Path aliases go here:

   ```json
   {
     "extends": "@krate/tsconfig",
     "compilerOptions": {
       "paths": { "@/*": ["./src/*"] }
     },
     "include": ["src", "krate.config.ts"]
   }
   ```

4. **Turn `index.html` into the root layout.** Global CSS and providers from
   `main.tsx` move here too:

   ```tsx
   // src/pages/_layout.tsx
   import "../index.css";

   export const metadata = {
     title: "My app",
     icons: { icon: "/favicon.svg" },
   };

   export default function Layout({ children }) {
     return <>{children}</>;
   }
   ```

   Do not add `<div id="root">`. Krate puts one around every page, so CSS written
   for `#root` still applies.

5. **Add the first page.** Without a router this is the whole app:

   ```tsx
   // src/pages/index.tsx
   import App from "../App";

   export default function Home() {
     return <App />;
   }
   ```

   A page has to define its component. `export { default } from "../App"` is not
   enough.

6. **Delete `index.html` and `src/main.tsx`,** then run `npm run dev`.

## React Router

### Move the routes to files

| React Router | Krate |
|--------------|-------|
| `<Route path="/about" element={<About />} />` | `src/pages/about.tsx` |
| `<Route path="/users/:id" />` | `src/pages/users/[id].tsx` |
| `<Route path="/files/*" />` | `src/pages/files/[...path].tsx` |
| `<Route path="*" />` | `src/pages/404.tsx` |
| A layout route with `<Outlet />` | `_layout.tsx` with `{children}` |
| `<Link to="/about">` | `<Link href="/about">`, no import |
| `<NavLink>` | `<Link>`: the link to the current page has `aria-current="page"` to style |
| `useNavigate()` | `useRouter()`: `router.push("/about")`, `router.back()` |
| `useParams()` | `useParams()` from `@krate/runtime` |
| `useLocation().pathname` | `usePathname()` |
| `useSearchParams()` | `useSearchParams()` returns the params only; change them with `router.push("?tab=two")` |
| A `loader` | an `async` page, or [`createResource`](/docs/features/data-fetching/) in the browser |
| `lazy()` for a route | not needed: every page has its own script |

```tsx
// src/pages/users/[id].tsx
import { useParams } from "@krate/runtime";
import { UserCard } from "@/components/UserCard";

export default function User() {
  const { id } = useParams();
  return (
    <main>
      <h1>User {id}</h1>
      <UserCard id={id} />
    </main>
  );
}
```

This page is built once and answers every id. To build a page for each id, export
[`generateStaticParams`](/docs/core-concepts/routing/#dynamic-routes). To render it
on each request, export `config = { ssr: true }`.

### Or keep React Router for now

In a large app you can mount the existing router under a catch-all page and move
one route at a time. A route with its own file wins over the catch-all.

```tsx
// src/router/RouterApp.tsx
"use client";
import { BrowserRouter } from "react-router";
import { AppRoutes } from "./AppRoutes";

export default function RouterApp() {
  if (typeof window === "undefined") return null;
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
```

```tsx
// src/pages/[[...path]].tsx
import RouterApp from "../router/RouterApp";

export const config = { ssr: true };

export default function Page() {
  return <RouterApp />;
}
```

These routes work as they did in Vite: the browser renders them, so their HTML is
empty. They run on Preact, which adds its size to those pages. Links from them to
a page that has moved must be plain `<a href>` links, because React Router only
knows its own routes.

## Code that expects a browser

Vite only runs components in the browser. Krate also renders them during the
build, where there is no `window`.

- Reads in `useEffect` and event handlers need no change.
- Reads while rendering, such as `useState(() => localStorage.getItem("theme"))` or
  `{window.innerWidth}`, work too. What depends on them is filled in by the
  browser, so it is missing from the HTML.
- A library that touches `window` as soon as it is imported should be imported in
  an effect: `useEffect(() => { import("some-library"); }, [])`.

## Deploying

`krate build` still writes to `dist`, with an HTML file for each page. Remove the
rule that sends every URL to `/index.html`, which would hide those files. An app
with dynamic pages, API routes or server rendering needs a server or a host
adapter; see [Deployment](/docs/guides/deployment/).

## See also

- [Routing](/docs/core-concepts/routing/)
- [React Compatibility](/docs/guides/react-compatibility/)
- [Environment Variables](/docs/features/environment-variables/)
- [Migrating from Next.js](/docs/guides/migrating-from-nextjs/)
