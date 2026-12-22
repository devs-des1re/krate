---
title: CRUD
order: 2
description: A task list with create, edit, complete and delete, using server actions and Drizzle.
---

# CRUD

A task list at `/tasks/` and an edit page at `/tasks/1/`. Changes go through
[server actions](/docs/guides/server-actions/) in plain forms, so everything here
works before the page's JavaScript has loaded.

See [Setup](/docs/recipes/#setup) for the packages this uses.

## Table and queries

```ts
// src/db/schema.ts
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const tasks = sqliteTable("tasks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  done: integer("done", { mode: "boolean" }).notNull().default(false),
});
```

```ts
// src/db/queries/tasks.ts
import { desc, eq } from "drizzle-orm";
import { db } from "../index";
import { tasks } from "../schema";

export function listTasks() {
  return db.select().from(tasks).orderBy(desc(tasks.id));
}

export async function getTask(id: number) {
  const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
  return task;
}

export async function createTask(title: string) {
  await db.insert(tasks).values({ title });
}

export async function updateTask(id: number, values: { title?: string; done?: boolean }) {
  await db.update(tasks).set(values).where(eq(tasks.id, id));
}

export async function deleteTask(id: number) {
  await db.delete(tasks).where(eq(tasks.id, id));
}
```

Run `npx drizzle-kit push` to create the table.

## Actions

```ts
// src/actions/tasks.ts
"use server";

import { redirect } from "@krate/runtime/server";
import { createTask, deleteTask, updateTask } from "../db/queries/tasks";

export interface TaskState {
  error: string;
  title?: string;
}

function readTitle(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return { title, error: "Enter a title" };
  if (title.length > 120) return { title, error: "Use at most 120 characters" };
  return { title, error: "" };
}

export async function addTask(_previous: TaskState, formData: FormData): Promise<TaskState> {
  const { title, error } = readTitle(formData);
  if (error) return { error, title };
  await createTask(title);
  redirect("/tasks/");
}

export async function saveTask(_previous: TaskState, formData: FormData): Promise<TaskState> {
  const { title, error } = readTitle(formData);
  if (error) return { error, title };
  await updateTask(Number(formData.get("id")), { title });
  redirect("/tasks/");
}

export async function toggleTask(formData: FormData) {
  await updateTask(Number(formData.get("id")), { done: formData.get("done") === "true" });
  redirect("/tasks/");
}

export async function removeTask(formData: FormData) {
  await deleteTask(Number(formData.get("id")));
  redirect("/tasks/");
}
```

An action is a public endpoint. In an app with accounts, check in each one that the
visitor is signed in and owns the task; see
[Authentication](/docs/features/authentication/).

## Form

One form creates and edits. When the title is refused, the action sends back the
error and what was typed, because React resets a form after its action:

```tsx
// src/components/TaskForm.tsx
"use client";

import { Button } from "@krate/components";
import { useActionState } from "react";
import { addTask, saveTask, type TaskState } from "../actions/tasks";

export function TaskForm({ id, title = "" }: { id?: number; title?: string }) {
  const [state, formAction, pending] = useActionState<TaskState, FormData>(id ? saveTask : addTask, { error: "" });
  return (
    <form action={formAction} className="task-form">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        defaultValue={state.title ?? title}
        aria-invalid={state.error ? "true" : undefined}
        aria-describedby="title-error"
      />
      <p id="title-error" role="alert">{state.error}</p>
      <Button type="submit" loading={pending}>{id ? "Save" : "Add task"}</Button>
    </form>
  );
}
```

## Pages

```tsx
// src/pages/tasks/index.tsx
import { Button, EmptyState } from "@krate/components";
import { removeTask, toggleTask } from "../../actions/tasks";
import { TaskForm } from "../../components/TaskForm";
import { listTasks } from "../../db/queries/tasks";
import "./tasks.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Tasks" };

export default async function TasksPage() {
  const tasks = await listTasks();
  return (
    <div className="tasks">
      <h1>Tasks</h1>
      <TaskForm />
      {tasks.length === 0 ? (
        <EmptyState icon="lucide:list-checks" title="No tasks yet" description="Add the first one above." />
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <form action={toggleTask}>
                <input type="hidden" name="id" value={task.id} />
                <input type="hidden" name="done" value={String(!task.done)} />
                <Button type="submit" variant="outline" size="sm">{task.done ? "Reopen" : "Done"}</Button>
              </form>
              <Link href={`/tasks/${task.id}/`} className={task.done ? "task-done" : undefined}>{task.title}</Link>
              <form action={removeTask}>
                <input type="hidden" name="id" value={task.id} />
                <Button type="submit" variant="ghost" size="sm" aria-label={`Delete ${task.title}`}>Delete</Button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

```tsx
// src/pages/tasks/[id].tsx
import { notFound } from "@krate/runtime/server";
import { TaskForm } from "../../components/TaskForm";
import { getTask } from "../../db/queries/tasks";
import "./tasks.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit task" };

export default async function EditTaskPage({ params }: { params: { id: string } }) {
  const id = Number(params.id);
  const task = Number.isInteger(id) ? await getTask(id) : undefined;
  if (!task) notFound();
  return (
    <div className="tasks">
      <h1>Edit task</h1>
      <TaskForm id={task.id} title={task.title} />
      <Link href="/tasks/">Back to tasks</Link>
    </div>
  );
}
```

```css
/* src/pages/tasks/tasks.css */
.tasks {
  max-width: 40rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.task-form {
  display: grid;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.task-form input {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--krate-border-strong);
  border-radius: var(--krate-radius);
  background: var(--krate-bg);
  color: var(--krate-fg);
  font: inherit;
}

.task-form [role="alert"] {
  margin: 0;
  color: var(--krate-danger-text);
}

.task-form button {
  justify-self: start;
}

.task-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.task-list li {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0;
}

.task-list a {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}

.task-done {
  text-decoration: line-through;
}
```

## Going further

- Ask before deleting with [`confirm()`](/docs/reference/component-library/#confirm).
- Show a [toast](/docs/reference/component-library/#toasts) with an Undo button
  after a delete.
- Update the list before the server answers with
  [`useOptimistic`](/docs/guides/server-actions/#useoptimistic).
