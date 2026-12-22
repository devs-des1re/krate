---
title: LLMs.txt
description: Emit llms.txt and llms-full.txt for AI agents and crawlers.
order: 17
---

# LLMs.txt

`llms.txt` is a growing convention that makes a docs or content site legible to
AI agents: a curated index of the site's pages, plus an optional full-text
concatenation.

Enable the built-in plugin:

```typescript
// krate.config.ts
export default defineConfig({
  plugins: [
    {
      name: "llms",
      options: {
        baseUrl: "https://example.com",
        contentDir: "src/content/docs",
        title: "My Docs",
        description: "Everything about My Project",
        // full: true,   // also emit llms-full.txt (default true)
      },
    },
  ],
});
```

`krate build` then writes two files into `outDir`:

- **`llms.txt`** - a Markdown index: the site title and description, then a
  bullet per page grouped by section (page title, URL, and description).
- **`llms-full.txt`** - the same header followed by every page's raw content.

`baseUrl`, `title`, and `description` fall back to `site.url`, `site.name`, and
`site.description` (or the deprecated `seo.*` aliases, and the docs plugin's
options) when omitted. Set `full: false` to skip `llms-full.txt`. Draft pages are excluded.

## One page as Markdown

The docs plugin publishes the Markdown source of every page beside it:
`/docs/guides/intro/` is also at `/docs/guides/intro.md`, and the docs home is
at `/docs.md`. Front matter and MDX imports are left out, and a page without a
`# Title` gets one from its `title`. HTML comments in the source are published
too.

Both docs themes show a **Copy page** button that copies this file, ready to
paste into an AI tool. The file is fetched on click, so pages do not grow.

Turn off the files and the button with `docs({ markdown: false })`. In a
[custom theme](/docs/guides/customizing-docs/), the URL is `props.markdownUrl`.

## Krate's own docs

krate.js.org publishes `/llms.txt` and `/llms-full.txt` for the framework docs
with this plugin. For agents that read files instead of fetching URLs, the
optional `@krate/docs` package (`npm i -D @krate/docs`, same version as
`@krate/core`) ships the same pages as Markdown under `node_modules/@krate/docs`,
with an `INDEX.md` and an `llms.txt` of its own.
