---
title: File uploads
order: 4
description: Upload images and PDFs with previews, check them on the server and serve them safely.
---

# File uploads

An upload page at `/files/` for images and PDFs. Files are checked on the server,
stored under a random name and listed with a link.

This recipe needs `@krate/components` and the `theme.css` file from
[Setup](/docs/recipes/#setup), but no database. It stores files on disk, which suits a
server you run yourself. Serverless hosts have no lasting disk; there, replace
`src/lib/files.ts` with calls to your object storage.

## Body size

Request bodies are limited to 1 MB by default. Raise the limit in your config:

```ts
// krate.config.ts
import { defineConfig } from "@krate/core";

export default defineConfig({
  server: { maxBodySize: 26 * 1024 * 1024 },
});
```

That fits five files of 5 MB. A larger request is refused before the action runs.

## Storage

```ts
// src/lib/files.ts
import { randomUUID } from "node:crypto";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";

const directory = resolve(process.env.UPLOAD_DIR || "uploads");
const MAX_SIZE = 5 * 1024 * 1024;

const types = [
  { extension: "png", type: "image/png", signature: [0x89, 0x50, 0x4e, 0x47] },
  { extension: "jpg", type: "image/jpeg", signature: [0xff, 0xd8, 0xff] },
  { extension: "gif", type: "image/gif", signature: [0x47, 0x49, 0x46, 0x38] },
  { extension: "pdf", type: "application/pdf", signature: [0x25, 0x50, 0x44, 0x46] },
];

function contentType(name: string) {
  if (!/^[0-9a-f-]{36}\.[a-z]+$/.test(name)) return "";
  return types.find(({ extension }) => name.endsWith(`.${extension}`))?.type ?? "";
}

export async function saveFile(file: File) {
  if (file.size > MAX_SIZE) return `${file.name} is larger than 5 MB`;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const match = types.find(({ signature }) => signature.every((byte, i) => bytes[i] === byte));
  if (!match) return `${file.name} is not a PNG, JPEG, GIF or PDF`;
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, `${randomUUID()}.${match.extension}`), bytes);
  return "";
}

export async function listFiles() {
  const names = await readdir(directory).catch(() => [] as string[]);
  return names.filter((name) => contentType(name) !== "");
}

export async function openFile(name: string) {
  const type = contentType(name);
  if (!type) return null;
  const bytes = await readFile(join(directory, name)).catch(() => null);
  return bytes ? { bytes, type } : null;
}
```

The type comes from the first bytes of the file, because the name and the type the
browser sends can be anything. The visitor's file name is never used as a path.
Add `uploads` to `.gitignore`.

## Action

```ts
// src/actions/files.ts
"use server";

import { redirect } from "@krate/runtime/server";
import { saveFile } from "../lib/files";

export interface UploadState {
  error: string;
}

export async function uploadFiles(_previous: UploadState, formData: FormData): Promise<UploadState> {
  const files = formData.getAll("files").filter((entry): entry is File => entry instanceof File && entry.size > 0);
  if (files.length === 0) return { error: "Choose a file" };
  if (files.length > 5) return { error: "Upload at most 5 files at a time" };
  const errors: string[] = [];
  for (const file of files) {
    const error = await saveFile(file);
    if (error) errors.push(error);
  }
  if (errors.length > 0) return { error: errors.join(". ") };
  redirect("/files/");
}
```

## Downloads

The files are outside `public`, so an API route sends them:

```ts
// src/api/files/[name].ts
import { openFile } from "../../lib/files";

export async function GET(_request: Request, { params }: { params: { name: string } }) {
  const file = await openFile(params.name);
  if (!file) return Response.json({ error: "File not found" }, { status: 404 });
  return new Response(file.bytes, {
    headers: {
      "Content-Type": file.type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
```

If only some visitors may see a file, check that here. SVG and HTML are left out on
purpose: opened from your domain, they can run scripts as your site.

## Page

```tsx
// src/components/UploadForm.tsx
"use client";

import { Button, FileUpload } from "@krate/components";
import { useActionState } from "react";
import { uploadFiles } from "../actions/files";

export function UploadForm() {
  const [state, formAction, pending] = useActionState(uploadFiles, { error: "" });
  return (
    <form action={formAction} encType="multipart/form-data" className="upload-form">
      <FileUpload
        name="files"
        label="Files"
        accept="image/png,image/jpeg,image/gif,.pdf"
        multiple
        maxSize={5 * 1024 * 1024}
        maxFiles={5}
        hint="PNG, JPEG, GIF or PDF, up to 5 MB each"
      />
      <p role="alert">{state.error}</p>
      <Button type="submit" loading={pending}>Upload</Button>
    </form>
  );
}
```

`encType` lets the browser send the files itself when the page's JavaScript has not
loaded yet.

```tsx
// src/pages/files/index.tsx
import { EmptyState } from "@krate/components";
import { UploadForm } from "../../components/UploadForm";
import { listFiles } from "../../lib/files";
import "./files.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Files" };

export default async function FilesPage() {
  const files = await listFiles();
  return (
    <div className="files">
      <h1>Files</h1>
      <UploadForm />
      {files.length === 0 ? (
        <EmptyState icon="lucide:folder-open" title="No files yet" description="Uploaded files show up here." />
      ) : (
        <ul className="file-list">
          {files.map((name) => (
            <li key={name}>
              <a href={`/api/files/${name}`} target="_blank">
                {name.endsWith(".pdf") ? "PDF document" : <img src={`/api/files/${name}`} alt="Uploaded file" loading="lazy" />}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

```css
/* src/pages/files/files.css */
.files {
  max-width: 48rem;
  margin: 0 auto;
  padding: 2rem 1rem;
}

.upload-form {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 2rem;
}

.upload-form [role="alert"] {
  margin: 0;
  color: var(--krate-danger-text);
}

.upload-form > button {
  justify-self: start;
}

.file-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
  gap: 1rem;
  padding: 0;
  list-style: none;
}

.file-list img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}
```

## Going further

- Keep the original name, the owner and the date in a table, as in the
  [CRUD recipe](/docs/recipes/crud/).
- In Docker, mount a volume for the upload directory and set `UPLOAD_DIR` to it, so
  a new version of the app keeps the files.
