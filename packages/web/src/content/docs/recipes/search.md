---
title: Search page
order: 3
description: A search page that updates while you type and keeps the query in the URL.
---

# Search page

A product search at `/products/`. The query lives in the URL (`?q=lamp`), so
results can be shared, reloaded and reached with the back button. The form works
without JavaScript; with it, results update while you type.

See [Setup](/docs/recipes/#setup) for the packages this uses.

## Table and query

```ts
// src/db/schema.ts
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description").notNull(),
});
```

```ts
// src/db/queries/products.ts
import { asc, sql } from "drizzle-orm";
import { db } from "../index";
import { products } from "../schema";

const PAGE_SIZE = 20;

export async function searchProducts(query: string, page: number) {
  const pattern = `%${query.replace(/[!%_]/g, "!$&")}%`;
  const rows = await db
    .select()
    .from(products)
    .where(
      query
        ? sql`(${products.name} like ${pattern} escape '!' or ${products.description} like ${pattern} escape '!')`
        : undefined,
    )
    .orderBy(asc(products.name), asc(products.id))
    .limit(PAGE_SIZE + 1)
    .offset((page - 1) * PAGE_SIZE);
  return { products: rows.slice(0, PAGE_SIZE), hasMore: rows.length > PAGE_SIZE };
}
```

`%` and `_` have a meaning in `LIKE`, so they are escaped: a search for `100%`
finds that text. Drizzle sends the values separately from the SQL, which prevents
SQL injection. The one extra row tells whether there is a next page.

Run `npx drizzle-kit push` to create the table.

## Search box

```tsx
// src/components/SearchBox.tsx
"use client";

import { Button } from "@krate/components";
import { useRouter } from "@krate/runtime";
import { useEffect, useRef } from "react";

export function SearchBox({ query }: { query: string }) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function search(value: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const text = value.trim();
      router.replace(text ? `/products/?q=${encodeURIComponent(text)}` : "/products/", { scroll: false });
    }, 250);
  }

  return (
    <form action="/products/" method="get" role="search" className="search-form">
      <label htmlFor="q">Search products</label>
      <input
        id="q"
        name="q"
        type="search"
        defaultValue={query}
        autoComplete="off"
        onInput={(event) => search(event.currentTarget.value)}
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
```

The search runs 250 ms after the last key. `router.replace` changes the URL without
adding a history entry for every pause, and a newer search cancels the one before.

## Page

```tsx
// src/pages/products/index.tsx
import { EmptyState } from "@krate/components";
import { SearchBox } from "../../components/SearchBox";
import { searchProducts } from "../../db/queries/products";
import "./products.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Products" };

function pageURL(query: string, page: number) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/products/?${search}` : "/products/";
}

export default async function ProductsPage({ searchParams }: { searchParams: { q?: string; page?: string } }) {
  const query = (searchParams.q ?? "").trim().slice(0, 100);
  const page = Math.min(Math.max(1, Math.trunc(Number(searchParams.page)) || 1), 1000);
  const { products, hasMore } = await searchProducts(query, page);
  return (
    <div className="products">
      <h1>Products</h1>
      <SearchBox query={query} />
      <p role="status">
        {products.length === 0 ? "No results" : `Page ${page}`}
        {query ? ` for "${query}"` : ""}
      </p>
      {products.length === 0 ? (
        <EmptyState icon="lucide:search-x" title="Nothing found" description="Try a shorter or different word." />
      ) : (
        <ul className="product-list">
          {products.map((product) => (
            <li key={product.id}>
              <h2>{product.name}</h2>
              <p>{product.description}</p>
            </li>
          ))}
        </ul>
      )}
      <nav aria-label="Pages" className="product-pages">
        {page > 1 ? <Link href={pageURL(query, page - 1)}>Previous</Link> : null}
        {hasMore ? <Link href={pageURL(query, page + 1)}>Next</Link> : null}
      </nav>
    </div>
  );
}
```

```css
/* src/pages/products/products.css */
.products {
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.search-form {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0.5rem;
}

.search-form label {
  grid-column: 1 / -1;
}

.search-form input {
  min-width: 0;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--krate-border-strong);
  border-radius: var(--krate-radius);
  background: var(--krate-bg);
  color: var(--krate-fg);
  font: inherit;
}

.product-list {
  padding: 0;
  list-style: none;
}

.product-list h2 {
  margin: 0;
  font-size: 1.125rem;
}

.product-pages {
  display: flex;
  gap: 1rem;
}
```

## Going further

- For a large table, use SQLite's [FTS5](https://www.sqlite.org/fts5.html): `LIKE`
  with a leading `%` reads every row.
- To search a list that is already on the page, use
  [`Command`](/docs/reference/component-library/#command-palette).
- To search your documentation, use the built-in [docs search](/docs/features/search/).
