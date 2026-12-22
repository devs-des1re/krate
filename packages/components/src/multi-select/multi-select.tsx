import './multi-select.css';
import { createSignal } from '@krate/runtime';
import { useId } from 'react';

export interface MultiSelectOption {
  value: string;
  label?: string;
  disabled?: boolean;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  defaultValue?: string[];
  name?: string;
  label?: string;
  placeholder?: string;
  emptyText?: string;
  max?: number;
  disabled?: boolean;
  onValueChange?: (values: string[]) => void;
  id?: string;
  class?: string;
  className?: string;
}

export function MultiSelect(props: MultiSelectProps) {
  var generatedId = useId();
  var uid = props.id || "krate-multi-" + generatedId;
  var options = props.options || [];
  var [values, setValues] = createSignal<string[]>(props.defaultValue || []);
  var [open, setOpen] = createSignal(false);
  var [query, setQuery] = createSignal("");
  var [active, setActive] = createSignal(0);
  var [status, setStatus] = createSignal("");
  var root: HTMLElement | null = null;

  function labelOf(value: string): string {
    var option = options.find(function (o) { return o.value === value; });
    return option ? option.label || option.value : value;
  }

  function matching(q: string): MultiSelectOption[] {
    q = q.trim().toLowerCase();
    return options.filter(function (o) { return !q || (o.label || o.value).toLowerCase().includes(q); });
  }

  function blocked(option: MultiSelectOption, chosen: string[]): boolean {
    return !!option.disabled || (props.max !== undefined && chosen.length >= props.max && !chosen.includes(option.value));
  }

  function commit(next: string[], message: string) {
    setValues(next);
    setStatus(message);
    if (props.onValueChange) props.onValueChange(next);
  }

  function focusInput() {
    var input = root ? (root.querySelector(".krate-multi-select-input") as HTMLElement | null) : null;
    if (input) input.focus();
  }

  function remove(value: string) {
    commit(values().filter(function (v) { return v !== value; }), labelOf(value) + " removed");
    focusInput();
  }

  function toggle(option: MultiSelectOption | undefined) {
    if (!option || blocked(option, values())) return;
    if (values().includes(option.value)) {
      remove(option.value);
      return;
    }
    commit(values().concat(option.value), (option.label || option.value) + " added");
    if (query()) {
      setQuery("");
      setActive(0);
    }
    focusInput();
  }

  function move(to: number) {
    var count = matching(query()).length;
    if (count === 0) return;
    setActive((to + count) % count);
    requestAnimationFrame(function () {
      var el = root ? root.querySelector("[data-active='true']") : null;
      if (el && el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    });
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open()) {
        setOpen(true);
        move(e.key === "ArrowDown" ? 0 : -1);
      } else move(active() + (e.key === "ArrowDown" ? 1 : -1));
    } else if (e.key === "Enter" && open()) {
      e.preventDefault();
      toggle(matching(query())[active()]);
    } else if (e.key === "Escape" && open()) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Backspace" && query() === "" && values().length > 0) {
      remove(values()[values().length - 1]);
    }
  }

  function handleFocusOut(e: FocusEvent) {
    var next = e.relatedTarget as Node | null;
    if (!next || !root || !root.contains(next)) {
      setOpen(false);
      setQuery("");
      setActive(0);
    }
  }

  return (
    <div
      class={"krate-multi-select" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}
      ref={function (el: Element) { root = el as HTMLElement; }}
      onBlur={handleFocusOut}
    >
      <div
        class="krate-multi-select-box"
        data-disabled={props.disabled ? "true" : undefined}
        onMouseDown={(e: MouseEvent) => {
          if (props.disabled || (e.target as HTMLElement).closest("button, input")) return;
          e.preventDefault();
          focusInput();
          setOpen(true);
        }}
      >
        {values().map((value) => (
          <span key={value} class="krate-multi-select-tag">
            <span>{labelOf(value)}</span>
            <button type="button" tabIndex={-1} aria-label={"Remove " + labelOf(value)} disabled={props.disabled} onClick={() => remove(value)}>
              <Icon name="lucide:x" width="12" height="12" />
            </button>
            {props.name ? <input type="hidden" name={props.name} value={value} disabled={props.disabled} /> : null}
          </span>
        ))}
        <input
          class="krate-multi-select-input"
          type="text"
          role="combobox"
          autoComplete="off"
          id={uid}
          aria-label={props.label}
          aria-autocomplete="list"
          aria-expanded={open() ? "true" : "false"}
          aria-controls={uid + "-list"}
          aria-activedescendant={open() && matching(query()).length > 0 ? uid + "-option-" + active() : undefined}
          aria-describedby={uid + "-chosen"}
          placeholder={values().length === 0 ? props.placeholder || "Select..." : undefined}
          disabled={props.disabled}
          value={query()}
          onInput={(e: Event) => {
            setQuery((e.target as HTMLInputElement).value);
            setActive(0);
            setOpen(true);
          }}
          onClick={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <span class="krate-multi-select-status" id={uid + "-chosen"}>{values().length > 0 ? "Selected: " + values().map(labelOf).join(", ") : "None selected"}</span>
      <span class="krate-multi-select-status" role="status">{status()}</span>
      <div class="krate-multi-select-list" role="listbox" aria-multiselectable="true" aria-label={props.label || "Options"} id={uid + "-list"} hidden={!open()}>
        {matching(query()).map((option, i) => (
          <div
            key={option.value}
            class="krate-multi-select-option"
            role="option"
            id={uid + "-option-" + i}
            aria-selected={values().includes(option.value) ? "true" : "false"}
            aria-disabled={blocked(option, values()) ? "true" : undefined}
            data-active={i === active() ? "true" : undefined}
            onMouseDown={(e: MouseEvent) => e.preventDefault()}
            onMouseMove={() => { if (active() !== i) setActive(i); }}
            onClick={() => toggle(option)}
          >
            <Icon name="lucide:check" width="14" height="14" />
            <span>{option.label || option.value}</span>
          </div>
        ))}
        {matching(query()).length === 0 ? <div class="krate-multi-select-empty">{props.emptyText || "No results."}</div> : null}
      </div>
    </div>
  );
}
