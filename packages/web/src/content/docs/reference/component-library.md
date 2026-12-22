---
title: Component Library
description: The @krate/components UI kit.
order: 3
---

# Component Library

`@krate/components` is a shadcn/ui-style set of accessible UI components built
on the Krate runtime. To recolour them, override `--krate-primary` - see
[Theming Components](/docs/guides/theming/).

```tsx
import { Button, Card, CardGrid, Badge, Aside, Steps, Tabs, Tooltip } from '@krate/components';
```

## Layout & content

| Component | Description | Props |
|-----------|-------------|-------|
| `Card` | Card container with title and children | `title`, `titleAs`, `class`, `className`, `id` |
| `CardGrid` | Responsive grid of cards | `class`, `className`, `id` |
| `LinkCard` | Card that renders as a link | `title`, `href`, `icon`, `class`, `className`, `id` |
| `LinkButton` | Button that renders as a link | `href`, `variant`, `size`, `icon`, `iconPosition`, `class`, `className`, `id` |
| `Button` | `<button>` with variants, sizes, a loading state and `asChild` | `variant`, `size`, `type`, `disabled`, `loading`, `asChild`, `class`, `aria-label`, `onClick` |
| `Badge` | Small status/label pill (variants + sizes) | `variant`, `size`, `class`, `className`, `id` |
| `Code` | Code block with highlighting that follows light and dark, also for text that changes at run time ([guide](/docs/guides/code-highlighting/)) | `lang`, `title`, `showCopy`, `highlight` |
| `Aside` | Callout / aside box | `type`, `title`, `icon`, `class`, `className` |
| `Alert` | Inline alert with title/description and variants | `variant`, `title`, `class`, `className`, `id` |
| `FileTree` | File tree display (`FileTree.Item`/`FileTree.Folder`) | `class`, `className` |
| `Steps` | Ordered steps (`Steps.Step`) with numbered indicators | `class`, `className` |
| `Tabs` | Tabbed panels (`Tabs.List`/`Tabs.Trigger`/`Tabs.Content`) | `defaultValue`, `class`, `className` |
| `Table` | Accessible table (`Table.Header`/`Table.Body`/`Table.Row`/`Table.Head`/`Table.Cell`/`Table.Caption`/`Table.Footer`) | `class` |
| `Breadcrumb` | Breadcrumb trail (`Breadcrumb.List`/`Breadcrumb.Item`/`Breadcrumb.Link`/`Breadcrumb.Page`/`Breadcrumb.Separator`) | `class` |
| `Pagination` | Prev/next + page links (pair with `paginationRange`) | `page`, `total`, `window`, `hrefPrefix`, `param`, `class`, `id`, `className` |
| `Skeleton` | CSS shimmer placeholder | `class` |

## Form controls

| Component | Description | Props |
|-----------|-------------|-------|
| `Checkbox` | Checkbox input | `name`, `value`, `defaultChecked`, `disabled`, `required`, `id`, `class`, `className`, `label` |
| `RadioGroup` | Grouped radio inputs | `defaultValue`, `label`, `class`, `className`, `id` |
| `Switch` | Toggle switch | `label`, `name`, `value`, `defaultChecked`, `disabled`, `required`, `id`, `class`, `className` |
| `Slider` | Range slider | `min`, `max`, `step`, `defaultValue`, `label`, `name`, `disabled`, `id`, `class`, `className`, `onChange`, `onInput` (optional: only a slider that passes a handler hydrates) |
| `Select` / `NativeSelect` | Searchable select / native `<select>` | Select: `options`, `placeholder`, `name`, `label`, `defaultValue`, `disabled`, `id`, `class`, `className`; NativeSelect: `name`, `label`, `placeholder`, `options`, `defaultValue`, `disabled`, `id`, `required`, `class`, `className` |
| `Input` | Text input | `type`, `value`, `defaultValue` and the native attributes and events of `<input>`: `min`, `max`, `step`, `pattern`, `minLength`, `maxLength`, `required`, `readonly`, `disabled`, `aria-*`, `data-*`, `onInput`, `onChange`, `onBlur`, ... |
| `Textarea` | Multi-line text input | `value`, `defaultValue`, `rows`, `autoGrow`, `showCount` and the native attributes and events of `<textarea>`, as on `Input` |
| `Label` | Form label | `htmlFor`, `disabled`, `required`, `class`, `className`, `id` |
| `Form` | Form container (`Form.ErrorSummary`/`Form.Field`/`Form.Input`/`Form.Textarea`/`Form.Submit`) | `action`, `method`, `class`, `className`, `id` |
| `OTPField` | One-time-password input | `length`, `value`, `name`, `onValueChange`, `disabled`, `label`, `autoFocus`, `onComplete` |
| `PasswordToggleField` | Password input with visibility toggle | `placeholder`, `value`, `disabled`, `id`, `name`, `showToggle`, `required`, `autoComplete`, `class`, `className` |
| `Toggle` / `ToggleGroup` | Toggle button(s) | Toggle: `variant`, `size`, `label`, `id`, `class`, `className`; ToggleGroup: `defaultValue`, `label`, `class`, `className` |
| `ThemeToggle` | Light, dark or system ([below](#light-and-dark-theme)) | `defaultTheme`, `storageKey`, `label`, `lightLabel`, `darkLabel`, `systemLabel`, `id`, `class`, `className` |
| `CopyButton` | Copies text and says "Copied" for two seconds | `value`, `label`, `copiedLabel`, `iconOnly`, `variant`, `size`, `disabled`, `onCopy`, `id`, `class`, `className` |
| `NumberField` | Number input with step buttons and locale formatting | `defaultValue`, `min`, `max`, `step`, `locale`, `format`, `name`, `label`, `placeholder`, `disabled`, `required`, `increaseLabel`, `decreaseLabel`, `onValueChange`, `id`, `class`, `className` |
| `FileUpload` | File input with drag and drop, previews and checks | `name`, `accept`, `multiple`, `maxSize`, `maxFiles`, `label`, `hint`, `disabled`, `required`, `onFilesChange`, `onReject`, `id`, `class`, `className` |
| `MultiSelect` | Searchable select for several values, shown as removable tags | `options`, `defaultValue`, `name`, `label`, `placeholder`, `emptyText`, `max`, `disabled`, `onValueChange`, `id`, `class`, `className` |

## Overlays & navigation

| Component | Description | Props |
|-----------|-------------|-------|
| `Accordion` | Collapsible sections | `defaultValue`, `label`, `class`, `className` |
| `Collapsible` | Collapsible container | `defaultValue`, `label`, `class`, `className` |
| `Dialog` | Modal dialog | `label`, `defaultValue`, `defaultOpen`, `open`, `onOpenChange`, `id`, `class`, `className` |
| `AlertDialog` | Confirmation dialog | `label`, `defaultValue`, `defaultOpen`, `open`, `onOpenChange`, `id`, `class`, `className` |
| `Popover` | Floating popover | `label`, `defaultValue`, `defaultOpen`, `open`, `onOpenChange`, `id`, `class`, `className` |
| `Sheet` | Edge-anchored dialog/drawer (`Sheet.Trigger`/`Sheet.Content`/`Sheet.Close`/`Sheet.Title`/`Sheet.Description`) | `label`, `defaultValue`, `defaultOpen`, `open`, `onOpenChange`, `id`, `class`, `className` |
| `Sidebar` | App sidebar that collapses and becomes a drawer on phones ([below](#app-sidebar)) | `brand`, `profile`, `label`, `defaultCollapsed`, `storageKey`, `menuLabel`, `closeLabel`, `collapseLabel`, `id`, `class`, `className` |
| `Command` | Filterable command list / palette | `items`, `placeholder`, `emptyText`, `label`, `class`, `id`, `onSelect` |
| `CommandDialog` | `Command` in a modal, opened with Ctrl+K or Cmd+K | `items`, `onSelect`, `hotkey`, `triggerLabel`, `label`, `placeholder`, `emptyText`, `id`, `class`, `className` |
| `HoverCard` | Card revealed on hover | `id`, `class`, `className` |
| `DropdownMenu` | Menu triggered by a button | `label`, `defaultValue`, `defaultOpen`, `open`, `onOpenChange`, `id`, `class`, `className` |
| `ContextMenu` | Right-click menu | `class`, `className` |
| `MenuBar` | Horizontal menu bar | `label`, `class`, `className` |
| `NavigationMenu` | Navigation menu | `label`, `class`, `className` |
| `Tooltip` | Hover tooltip | `id`, `class`, `className` |
| `Toast` | Toast notifications | `variant` |

## Feedback & display

| Component | Description | Props |
|-----------|-------------|-------|
| `Progress` | Progress indicator | `value`, `max`, `label`, `class`, `className`, `id` |
| `Avatar` | Avatar image/fallback | `src`, `alt`, `fallback`, `size`, `class`, `className`, `id` |
| `Separator` | Horizontal/vertical divider | `orientation`, `decorative`, `style`, `class`, `className`, `id` |
| `AspectRatio` | Fixed aspect-ratio box | `ratio`, `class`, `className`, `id` |
| `ScrollArea` | Styled scroll container | `orientation`, `maxHeight`, `label`, `class`, `className`, `id` |
| `VisuallyHidden` | Accessible hidden content | `class`, `className`, `id` |
| `Toolbar` | Toolbar of controls | `label`, `class`, `className` |
| `EmptyState` | What a list shows when it has nothing: icon, title, text and an action | `icon`, `title`, `description`, `action`, `id`, `class`, `className` |
| `VirtualList` | List that renders only the rows in view | `items`, `rowHeight`, `height`, `renderRow`, `getKey`, `overscan`, `label`, `id`, `class`, `className` |

## Zero-JS compound components

The interactive components use Krate's compiler-erased CSS signals and a
namespaced part API, so they ship **no page JavaScript bundle**. Compose them
with dotted parts and literal `value`s:

```tsx
<Accordion defaultValue="q1">
  <Accordion.Item>
    <Accordion.Trigger value="q1">Question</Accordion.Trigger>
    <Accordion.Content value="q1">Answer</Accordion.Content>
  </Accordion.Item>
</Accordion>
```

This applies to `Tabs`, `Accordion`/`AccordionMultiple`, `Collapsible`,
`RadioGroup`, `ToggleGroup`/`ToggleGroupMultiple`, `DropdownMenu`, `MenuBar`,
`NavigationMenu`, `Popover`, `Dialog`, `AlertDialog`, `Sheet`, and `Toast`. See
[CSS Scopes](/docs/core-concepts/css-signals/) for the model.

`Switch`, `Checkbox`, `Progress`, and `NativeSelect` are built on native elements
or pure CSS. `Select`, `ContextMenu`, `Command`, `OTPField`,
`PasswordToggleField`, `Pagination`, `Tooltip`, and `HoverCard` use runtime
signals or event handlers and hydrate on the page (the tooltip and the hover card
need them for Escape dismissal).

Every compound component is used **namespaced** - `Breadcrumb.List`,
`Table.Row`, `Steps.Step`, `Form.Field`, `FileTree.Folder`, `Tabs.Trigger`,
`Dialog.Content`, `Toolbar.Button`, and so on. The flat exports
(`BreadcrumbList`, `TableRow`, ...) still work as deprecated aliases.

An instance's `value`s must be literals. Each instance on a page gets its own
option set, so two `Dialog`s can use different content `value`s.

A trigger and a content may leave `value` off. Those without a value are paired
with each other, so `<Dialog.Trigger>` and `<Dialog.Content>` with no values open
each other (the same goes for `Sheet`, `Popover` and `DropdownMenu`). A trigger
that no content can answer, because every content in the widget has a value and
the trigger does not (or the other way round), is reported as `KR8351` rather
than silently never opening.

Parts generated by mapping over an array that is known at build time work like
parts written out by hand. For options known only at runtime, use the native
`<Select options={...}/>` component rather than a scope component; a part whose
`value` cannot be read at build time is reported as `KR8820`.

## Accessibility and keyboard

Overlay and disclosure components work with a pointer through CSS alone. Pages
that use one also inline a small (about 3 KB) keyboard and ARIA enhancer, so the
same components are fully keyboard operable:

| Component | Keyboard | ARIA |
|-----------|----------|------|
| `Dialog`, `AlertDialog`, `Sheet` | Enter/Space on the trigger opens and moves focus into the dialog; Tab and Shift+Tab stay inside; Escape or `Close` closes and returns focus to the trigger | trigger: `role=button`, `aria-haspopup=dialog`, `aria-expanded`, `aria-controls`; panel: `role=dialog` (`alertdialog` for `AlertDialog`), `aria-modal`, `aria-labelledby` from `*.Title`, `aria-describedby` from `*.Description` (or `label`) |
| `Popover` | Enter/Space opens and moves focus in; Escape closes and restores focus | as above, non-modal |
| `DropdownMenu` | Enter/Space/ArrowDown opens and focuses the first item; Up/Down/Home/End move; Escape or activating an item closes and restores focus | trigger `aria-haspopup=menu`; panel `role=menu`; items `role=menuitem` |
| `MenuBar` | as `DropdownMenu`, plus Left/Right between menus | as `DropdownMenu` |
| `NavigationMenu`, `Accordion`, `Collapsible` | Enter/Space toggles and keeps focus | trigger `role=button`, `aria-expanded`, `aria-controls` |
| `Tabs` | Roving tabindex; Left/Right/Home/End select | `role=tablist` > `role=tab` with `aria-selected` |
| `Switch`, `Checkbox` | Space toggles (a native checkbox) | `role=switch` on the Switch input, named by `label`; both submit under `name`/`value` |
| `Select` | Enter, Space or the arrows on the button open it and focus the search field; Up/Down/Home/End move the active option, Enter chooses, Escape closes and returns to the button, Tab closes | button `role=combobox`; search field `role=combobox` with `aria-activedescendant`; options `role=option` |
| `Command` | Up/Down/Home/End move the active option (kept in view), Enter chooses (ignored while an IME is composing) | input `role=combobox`, `aria-expanded` follows the results, `aria-activedescendant` |
| `ContextMenu` | The trigger is focusable; the ContextMenu key or Shift+F10 opens the menu on its first item; Up/Down/Home/End move, Enter/Space choose, Escape closes and returns to the trigger | panel `role=menu`; items `role=menuitem`, `aria-disabled` for disabled ones |
| `Tooltip`, `HoverCard` | Shown on focus and hover; Escape hides them; the pointer can move onto the tip. `asChild` on the trigger describes a real button or link without a second tab stop | trigger `aria-describedby` the content (`role=tooltip`; `role=group` for the card) |
| `OTPField` | Typing moves to the next box; Backspace on an empty box clears the previous digit; arrows, Home and End move; paste and one-time-code autofill fill all boxes | group labelled by `label`; first box `autocomplete=one-time-code` |

The hidden controller inputs are `aria-hidden` and out of the tab order, so
nothing unnamed is announced. With JavaScript disabled, mouse and touch still
work; keyboard operation needs the enhancer.

`OTPField` names each digit ("Verification code digit 1 of 6"; set `label` to
change the prefix) and `Command` names its input and list (`label`).

### Contrast

The default `--krate-primary` is `#c2410c`, which keeps white text on every
primary `Button`, `Badge`, `LinkButton`, and active `Pagination` page at 4.5:1 or
better (AA). `--krate-primary-text` is the same hue as readable *text* on the
page background (lighter in dark mode), and `--krate-danger-text`,
`--krate-success-text`, and `--krate-warning-text` do the same for status text.
See [Theming Components](/docs/guides/theming/).

### Right-to-left

Component CSS uses logical properties (`margin-inline-start`,
`inset-inline-end`, `border-inline-start`, `text-align: start`), so setting
`dir="rtl"` on `<html>` mirrors `Steps`, `LinkCard`, `Label`,
`PasswordToggleField`, `Table`, `Switch`, `Tooltip`, `HoverCard`, and `Popover`.

A modal `Dialog`, `AlertDialog` or `Sheet` also dims the page behind it, makes it
`inert`, locks page scrolling and, for `Dialog` and `Sheet`, closes when the
backdrop is clicked. Set `--krate-backdrop` to change the colour.

`Form.Field` links its `description` and `error` to the control inside with
`aria-describedby` and sets `aria-invalid` when there is an error; give two fields
with the same label different `id`s. `Card` renders its title as a heading (`h3`;
`titleAs` changes the level), and `ScrollArea` is a named region.

## Loading buttons

`loading` puts a spinner in the button, sets `aria-busy` and ignores clicks, so a
double click sends one request. The button keeps its focus, and a loading submit
button does not submit the form:

```tsx
const [saving, setSaving] = createSignal(false);

async function save() {
  setSaving(true);
  await postJson("/api/profile", profile());
  setSaving(false);
}

<Button loading={saving()} onClick={save}>Save</Button>
```

## Light and dark theme

```tsx
import { ThemeToggle } from '@krate/components';

<ThemeToggle defaultTheme="system" />
```

It adds a small inline script to the page's `<head>` that sets `data-theme` on
`<html>` to `light` or `dark` before the first paint, so there is no flash, and
keeps the choice in `localStorage` under `storageKey` (default `theme`). Other
tabs follow. The component ships no page JavaScript. The tokens of this library
respond to `data-theme`; use `[data-theme='dark']` for your own.

Put the toggle in the layout. If it is only on one page, such as settings, put
`<ThemeScript />` with the same props in the layout, so every page starts in the
chosen theme.

## App sidebar

```tsx
import { Sidebar } from '@krate/components';

export default function AppLayout({ children }) {
  return (
    <Sidebar.Layout>
      <Sidebar
        brand="Acme"
        profile={
          <Sidebar.Profile name="Sam Lee" detail="sam@example.com">
            <a href="/settings" aria-label="Settings"><Icon name="lucide:settings" /></a>
          </Sidebar.Profile>
        }
      >
        <Sidebar.Link href="/" icon="lucide:house" label="Home" />
        <Sidebar.Link href="/inbox" icon="lucide:inbox" label="Inbox">12</Sidebar.Link>
        <Sidebar.Group label="Team">
          <Sidebar.Link href="/people" icon="lucide:users" label="People" />
        </Sidebar.Group>
      </Sidebar>
      <main>{children}</main>
    </Sidebar.Layout>
  );
}
```

The button in the header collapses it to icons. The choice is kept in
`localStorage` and applied before the first paint. Give every link an `icon`, or
its label stays visible in the narrow bar. Below 768px the header becomes a top bar with a menu
button, and the navigation opens as a modal drawer: focus stays inside, and
Escape, a click outside or following a link closes it. `profile` takes any
content and stays at the bottom.

`<Link>` marks the current page on pages that ship the router. On pages without
JavaScript, pass `active` to the link of the current page. Set
`--krate-sidebar-width` to change the width (default 256px). The sidebar uses a
small inline script and no page JavaScript. Use one per page.

## Empty state

```tsx
<EmptyState
  icon="lucide:inbox"
  title="No messages"
  description="New messages show up here."
  action={<LinkButton href="/new">Write one</LinkButton>}
/>
```

## Copy button

`<CopyButton value="npm install" />` copies `value` and shows "Copied", which
screen readers announce too. With `iconOnly` the `label` becomes the accessible
name. It also works on plain `http` pages, where browsers have no clipboard API.

## Number field

```tsx
<NumberField
  label="Price"
  name="price"
  defaultValue={1234.5}
  min={0}
  step={0.5}
  locale="de-DE"
  format={{ style: "currency", currency: "EUR" }}
  onValueChange={(value) => setPrice(value)}
/>
```

`format` takes the options of `Intl.NumberFormat`. `locale` defaults to `en-US`
rather than the visitor's, so the HTML and the browser agree. The text is read in
the same locale, formatted and kept between `min` and `max` when the field loses
focus. Up and Down change it by `step`, Page Up and Page Down by ten steps. The
form receives the plain number (`1234.5`), and `onValueChange` a number, or `null`
when the field is empty.

## Form error summary

`Form.ErrorSummary` lists what is wrong with a form. Each message links to its
field, and following the link focuses it. `id` is the `id` of the control:

```tsx
<Form method="post">
  <Form.ErrorSummary errors={errors()} />
  <Form.Field label="Email" error={errorFor("email")}>
    <Form.Input id="email" name="email" />
  </Form.Field>
</Form>
```

`title` changes the heading ("Please fix these fields"). Nothing shows while
`errors` is empty. Errors that appear later are announced by screen readers.

## Textarea that grows and counts

```tsx
<Textarea name="bio" autoGrow showCount maxLength={200} />
```

`autoGrow` makes the field as tall as its text, starting at `rows` and stopping at
`--krate-textarea-max-height` (default 60vh), where it scrolls. `showCount` shows
the number of characters, with the limit when `maxLength` is set. Both work
without page JavaScript, through a small inline script.

## Command palette

```tsx
import { CommandDialog } from '@krate/components';
import { useRouter } from '@krate/runtime';

const router = useRouter();

<CommandDialog
  triggerLabel="Search"
  items={[
    { value: "/projects", label: "Projects", group: "Pages" },
    { value: "/settings", label: "Settings", group: "Pages", keywords: "profile account" },
  ]}
  onSelect={(value) => router.push(value)}
/>
```

Put it in the layout so Ctrl+K (Cmd+K on a Mac) works on every page. `hotkey`
changes the letter, and `hotkey={false}` turns the shortcut off. `triggerLabel`
adds a button that opens it; without one there is only the shortcut, which touch
screens do not have. The search starts empty each time.

## File upload

```tsx
<form method="post" encType="multipart/form-data">
  <FileUpload
    name="photos"
    accept="image/*,.pdf"
    multiple
    maxSize={5 * 1024 * 1024}
    maxFiles={10}
    hint="Images or PDF, up to 5 MB"
  />
  <button>Upload</button>
</form>
```

Files are chosen with the browser's dialog or dropped on the box. Images show a
preview, and every file can be removed. With `multiple`, choosing again adds to
the list; without it, the new file replaces the old one. A file with the wrong
type or size is left out and the reason is shown (`onReject` receives it too).
The files are in a normal file input, so the form submits them as usual. To send
them yourself, use `onFilesChange`. These checks help the visitor; check type and
size on the server as well.

## Multi-select

```tsx
<MultiSelect
  label="Languages"
  name="languages"
  options={[{ value: "ts", label: "TypeScript" }, { value: "go", label: "Go" }]}
  defaultValue={["ts"]}
  max={3}
  onValueChange={(values) => setLanguages(values)}
/>
```

Typing filters the list, Up and Down move through it, Enter adds or removes the
option, Escape closes it and Backspace in the empty field removes the last tag.
The form receives `name` once per value, so read it with
`formData.getAll("languages")`.

## Virtual list

```tsx
<VirtualList
  label="Users"
  items={users()}
  rowHeight={48}
  height={480}
  getKey={(user) => user.id}
  renderRow={(user) => <UserRow user={user} />}
/>
```

Only the rows in view are in the page, plus `overscan` (default 5) above and
below, so thousands of rows scroll smoothly. Every row is `rowHeight` pixels high.
The browser's own find cannot see rows that are not rendered, so offer a search
field, and use a plain list or `Pagination` for a few hundred rows.

## Props every component takes

Every component accepts `class` (with `className` as an alias) for extra classes on
its root element, and form-like ones accept `id`. `Checkbox` and `Switch` are native
inputs: `name`, `value`, `defaultChecked`, `disabled`, `required` and `id` go on the
input, so they submit with a form and pair with `<Label htmlFor>`.

## Controlling overlays

`Dialog`, `AlertDialog`, `Sheet`, `Popover`, and `DropdownMenu` accept:

| Prop | Meaning |
|------|---------|
| `defaultOpen` | Open the first content on load (a literal, no JS) |
| `defaultValue` | Open the content with this literal `value` on load (no JS) |
| `open` | Controlled state; `true` opens the first content, `false` closes it |
| `onOpenChange` | Called with `true`/`false` whenever the overlay opens or closes |
| `id` | Element id, a handle for the functions below |

Passing `open` or `onOpenChange` hydrates a small bridge for that overlay only;
overlays that use neither stay free of page JS.

```tsx
const [open, setOpen] = createSignal(false);

<Dialog open={open()} onOpenChange={setOpen}>
  <Dialog.Content value="c">
    <Dialog.Title>Edit profile</Dialog.Title>
    <Dialog.Close>Close</Dialog.Close>
  </Dialog.Content>
</Dialog>
```

From any client code, `openOverlay('#id', value?)`, `closeOverlay('#id')`,
`setOverlayOpen('#id', open)`, `isOverlayOpen('#id')`, and
`onOverlayChange('#id', cb)` drive an overlay that has an `id` (or any element
inside it). They return `false` when the target is not an overlay.

### Confirm

`confirm()` asks a question in a dialog styled like `AlertDialog` and resolves to
`true` or `false`:

```tsx
import { confirm } from '@krate/components';

async function remove() {
  if (await confirm("Delete this project?")) await deleteProject();
}

await confirm({
  title: "Delete this project?",
  description: "This cannot be undone.",
  confirmText: "Delete",
  cancelText: "Keep it",
  variant: "destructive",
});
```

Escape, a click outside and the cancel button resolve to `false`. Focus stays in
the dialog and goes back afterwards; with `variant: "destructive"` it starts on
the cancel button. Like `toast()`, it is client-only and needs nothing on the page.

### Toasts

`<Toast>` renders a toast in the page. For notifications from event handlers,
call `toast()`; it appends to an `aria-live="polite"` region at the bottom
corner and uses the same styles:

```tsx
import { toast } from '@krate/components';

toast({ title: 'Saved', description: 'Your changes were saved.', variant: 'success' });
```

Options: `title`, `description`, `variant` (`default`, `success`, `destructive`,
`loading`), `duration` in milliseconds (default 5000; `0` keeps it until closed),
`action` and `id`. `toast()` is client-only; calling it during server rendering
throws. It needs no `<Toast>` or other host on the page: it creates its own region and ships the toast styles itself, so importing `toast`
is enough.

The time stops while the pointer is over the toasts or one of them has the focus.
At most three are visible. Older ones wait, with their time stopped, and come
back when there is room. `toast.limit(5)` changes the number.

`toast()` returns `{ id, dismiss, update }`. `update` changes the toast in place
and restarts its time. Calling `toast()` with the `id` of a visible toast
replaces that toast instead of adding one:

```tsx
const upload = toast({ title: "Uploading", duration: 0 });
upload.update({ title: "Uploaded", variant: "success", duration: 5000 });
```

`action` adds a button, for example to undo or retry. The toast closes after it
runs; call `event.preventDefault()` to keep it open:

```tsx
toast({
  title: "Message deleted",
  duration: 8000,
  action: { label: "Undo", onClick: () => restore(message) },
});
```

`toast.promise` shows one toast that goes from loading to the result. It takes a
promise or a function that returns one, and returns the promise, so you can still
await it. `success` and `error` are a message, options, or a function of the
result:

```tsx
toast.promise(() => saveProfile(form), {
  loading: "Saving",
  success: (user) => `Saved ${user.name}`,
  error: (err) => ({ title: "Could not save", description: err.message }),
});
```

`toast.dismiss(id)` closes one toast and `toast.dismiss()` closes all of them.

## Not yet included

These larger components are planned and not part of the library yet: Combobox,
DatePicker/Calendar, DataTable, Carousel.
