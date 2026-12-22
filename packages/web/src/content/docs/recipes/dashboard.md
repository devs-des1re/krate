---
title: Dashboard
order: 5
description: A dashboard with a collapsible sidebar, totals, a chart and a table of recent orders.
---

# Dashboard

A dashboard at `/dashboard/` with a sidebar that collapses on desktop and opens as
a drawer on phones. The layout, the chart and the table are HTML and CSS.

See [Setup](/docs/recipes/#setup) for the packages this uses.

## Table and queries

```ts
// src/db/schema.ts
import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  customer: text("customer").notNull(),
  cents: integer("cents").notNull(),
  status: text("status", { enum: ["paid", "pending", "refunded"] }).notNull().default("pending"),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export type Order = typeof orders.$inferSelect;
```

```ts
// src/db/queries/orders.ts
import { count, countDistinct, desc, eq, gte, sql, sum } from "drizzle-orm";
import { db } from "../index";
import { orders } from "../schema";

export async function orderTotals() {
  const [paid] = await db
    .select({ cents: sum(orders.cents), orders: count(), customers: countDistinct(orders.customer) })
    .from(orders)
    .where(eq(orders.status, "paid"));
  const [pending] = await db.select({ orders: count() }).from(orders).where(eq(orders.status, "pending"));
  return {
    cents: Number(paid.cents ?? 0),
    orders: paid.orders,
    customers: paid.customers,
    pending: pending.orders,
  };
}

export async function ordersPerDay(days: number) {
  const dates = Array.from({ length: days }, (_, i) =>
    new Date(Date.now() - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10),
  );
  const day = sql<string>`date(${orders.createdAt})`;
  const rows = await db.select({ day, orders: count() }).from(orders).where(gte(day, dates[0])).groupBy(day);
  const found = new Map(rows.map((row) => [row.day, row.orders]));
  return dates.map((date) => ({ date, orders: found.get(date) ?? 0 }));
}

export function recentOrders(limit: number) {
  return db.select().from(orders).orderBy(desc(orders.id)).limit(limit);
}
```

Money is stored in cents, so sums are exact. `ordersPerDay` fills in the days
without orders, which the database leaves out. Days are in UTC.

Run `npx drizzle-kit push` to create the table.

## Layout

Every page in `src/pages/dashboard` gets this layout:

```tsx
// src/pages/dashboard/_layout.tsx
import { Sidebar } from "@krate/components";
import "./dashboard.css";

export default function DashboardLayout({ children }: { children: any }) {
  return (
    <Sidebar.Layout>
      <Sidebar
        brand="Acme"
        profile={
          <Sidebar.Profile name="Sam Lee" detail="sam@example.com">
            <a href="/dashboard/settings/" aria-label="Settings">
              <Icon name="lucide:settings" width="16" height="16" />
            </a>
          </Sidebar.Profile>
        }
      >
        <Sidebar.Link href="/dashboard/" icon="lucide:layout-dashboard" label="Overview" />
        <Sidebar.Link href="/dashboard/orders/" icon="lucide:receipt" label="Orders" />
      </Sidebar>
      <div className="dashboard">{children}</div>
    </Sidebar.Layout>
  );
}
```

The root layout wraps this one too, and has the `<main>` element. If it has a navbar
that should not show on the dashboard, move your public pages and their navbar into a
[route group](/docs/core-concepts/routing/#route-groups), and use `<main>` instead of
the `dashboard-page` element here.

## Chart

A bar chart needs no library:

```tsx
// src/components/BarChart.tsx
export function BarChart({ label, data }: { label: string; data: { label: string; value: number }[] }) {
  const max = Math.max(1, ...data.map((item) => item.value));
  return (
    <ol className="chart" aria-label={label}>
      {data.map((item) => (
        <li key={item.label}>
          <span>{item.value}</span>
          <span className="chart-bar" style={{ height: `${(item.value / max) * 100}%` }}></span>
          <span>{item.label}</span>
        </li>
      ))}
    </ol>
  );
}
```

Each bar has its number and its label as text, so screen readers can read the chart.

## Table

```tsx
// src/components/OrdersTable.tsx
import { Badge, EmptyState, Table } from "@krate/components";
import type { Order } from "../db/schema";
import { formatMoney } from "../lib/format";

export function OrdersTable({ orders }: { orders: Order[] }) {
  if (orders.length === 0) {
    return <EmptyState icon="lucide:receipt" title="No orders yet" description="New orders show up here." />;
  }
  return (
    <Table>
      <Table.Header>
        <Table.Row>
          <Table.Head>Order</Table.Head>
          <Table.Head>Customer</Table.Head>
          <Table.Head>Date</Table.Head>
          <Table.Head>Status</Table.Head>
          <Table.Head>Amount</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {orders.map((order) => (
          <Table.Row key={order.id}>
            <Table.Cell>#{order.id}</Table.Cell>
            <Table.Cell>{order.customer}</Table.Cell>
            <Table.Cell>{order.createdAt.slice(0, 10)}</Table.Cell>
            <Table.Cell><Badge variant={order.status === "paid" ? "default" : "secondary"}>{order.status}</Badge></Table.Cell>
            <Table.Cell>{formatMoney(order.cents)}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
```

```ts
// src/lib/format.ts
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function formatMoney(cents: number) {
  return money.format(cents / 100);
}
```

## Pages

```tsx
// src/pages/dashboard/index.tsx
import { Card } from "@krate/components";
import { BarChart } from "../../components/BarChart";
import { OrdersTable } from "../../components/OrdersTable";
import { ordersPerDay, orderTotals, recentOrders } from "../../db/queries/orders";
import { formatMoney } from "../../lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Overview" };

export default async function OverviewPage() {
  const [totals, days, orders] = await Promise.all([orderTotals(), ordersPerDay(7), recentOrders(5)]);
  const stats = [
    { label: "Revenue", value: formatMoney(totals.cents) },
    { label: "Paid orders", value: totals.orders },
    { label: "Customers", value: totals.customers },
    { label: "Pending", value: totals.pending },
  ];
  return (
    <div className="dashboard-page">
      <h1>Overview</h1>
      <dl className="stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>
      <Card title="Orders, last 7 days" titleAs="h2">
        <BarChart label="Orders per day" data={days.map((day) => ({ label: day.date.slice(5), value: day.orders }))} />
      </Card>
      <Card title="Recent orders" titleAs="h2">
        <OrdersTable orders={orders} />
      </Card>
    </div>
  );
}
```

```tsx
// src/pages/dashboard/orders.tsx
import { OrdersTable } from "../../components/OrdersTable";
import { recentOrders } from "../../db/queries/orders";

export const dynamic = "force-dynamic";
export const metadata = { title: "Orders" };

export default async function OrdersPage() {
  const orders = await recentOrders(100);
  return (
    <div className="dashboard-page">
      <h1>Orders</h1>
      <OrdersTable orders={orders} />
    </div>
  );
}
```

```tsx
// src/pages/dashboard/settings.tsx
import { ThemeToggle } from "@krate/components";

export const metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <div className="dashboard-page">
      <h1>Settings</h1>
      <div>
        <ThemeToggle />
      </div>
    </div>
  );
}
```

```css
/* src/pages/dashboard/dashboard.css */
.dashboard {
  min-width: 0;
  padding: 1rem;
}

.dashboard-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

.dashboard-page > h1,
.dashboard-page > .krate-card {
  margin: 0;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 1rem;
  margin: 0;
}

.stats div {
  padding: 1rem;
  border: 1px solid var(--krate-border);
  border-radius: var(--krate-radius);
}

.stats dd {
  margin: 0;
  font-size: 1.5rem;
  font-variant-numeric: tabular-nums;
}

.chart {
  display: flex;
  gap: 0.5rem;
  height: 12rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.chart li {
  display: grid;
  flex: 1;
  grid-template-rows: auto minmax(0, 1fr) auto;
  align-items: end;
  font-size: 0.75rem;
  text-align: center;
}

.chart-bar {
  min-height: 2px;
  background: var(--krate-primary);
}
```

## Going further

- Require an account: list `/dashboard` under `protect` in
  [Authentication](/docs/features/authentication/), and take the name in the profile
  from the session.
- For long lists, add pages as in the [Search recipe](/docs/recipes/search/) or use
  [`VirtualList`](/docs/reference/component-library/#virtual-list).
