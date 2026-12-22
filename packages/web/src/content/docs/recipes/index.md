---
title: Recipes
order: 1
description: Complete, copy-paste examples for the pages most apps need.
sidebar:
  label: Recipes
  order: 3
  collapsible: true
---

# Recipes

Complete examples for the pages most apps need. Each one lists every file, so you
can copy them into an app and run it.

| Recipe | What you get |
|--------|--------------|
| [CRUD](/docs/recipes/crud/) | A task list: create, edit, complete and delete, with validation |
| [Search](/docs/recipes/search/) | Results that update while you type, with a URL you can share |
| [File uploads](/docs/recipes/uploads/) | Uploads with previews, checks on the server, and safe downloads |
| [Dashboard](/docs/recipes/dashboard/) | A sidebar layout with totals, a chart and a table |

## Setup

The recipes use the [component library](/docs/reference/component-library/). All
but File uploads also use [Drizzle](https://orm.drizzle.team) with SQLite. This
creates an app with both:

```sh
npm create krate-app@latest my-app -- --with drizzle
cd my-app
```

In an existing app, add the packages and the two files that `--with drizzle`
creates, `src/db/index.ts` and `drizzle.config.ts`:

```sh
npm install @krate/components drizzle-orm @libsql/client
npm install -D drizzle-kit
```

```ts
// src/db/index.ts
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema";

export const db = drizzle(createClient({ url: process.env.DATABASE_URL ?? "file:local.db" }), { schema });
```

```ts
// drizzle.config.ts
import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  dialect: "sqlite",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "file:local.db" },
});
```

Give the components and your pages the same colors. This file points the variables
of a new app at the [component tokens](/docs/guides/theming/), so everything follows
light and dark:

```css
/* src/styles/theme.css */
@import "@krate/components/src/tokens.css";

:root {
  --krate-primary: #007a99;
  --bg: var(--krate-bg);
  --bg-soft: var(--krate-bg-subtle);
  --card: var(--krate-card-bg);
  --border: var(--krate-border);
  --text: var(--krate-fg);
  --text-muted: var(--krate-muted);
  --accent: var(--krate-primary-text);
}
```

Import it in `src/pages/_layout.tsx`, below `global.css`:
`import "../styles/theme.css";`. If your app has its own design, set the `--krate-*`
tokens to your colors instead.

Each recipe adds a table to `src/db/schema.ts`. Keep the tables you already have,
then update the database:

```sh
npx drizzle-kit push
```

These pages read data for each request, so they need a server: run them with
`krate dev`, `krate start` or one of the
[server targets](/docs/guides/deployment/).
