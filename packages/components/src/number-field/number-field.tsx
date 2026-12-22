import '../input/input.css';
import './number-field.css';
import { createSignal } from '@krate/runtime';
import { clampNumber, numberFormatter, stepNumber } from './number-format';

export interface NumberFieldProps {
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  locale?: string;
  format?: Intl.NumberFormatOptions;
  name?: string;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  increaseLabel?: string;
  decreaseLabel?: string;
  onValueChange?: (value: number | null) => void;
  id?: string;
  class?: string;
  className?: string;
}

export function NumberField(props: NumberFieldProps) {
  var numbers = numberFormatter(props.locale || "en-US", props.format);
  var step = props.step || 1;
  var initial = props.defaultValue === undefined ? null : props.defaultValue;
  var [value, setValue] = createSignal<number | null>(initial);
  var [text, setText] = createSignal(initial === null ? "" : numbers.format(initial));

  function commit(next: number | null) {
    var changed = next !== value();
    setValue(next);
    setText(next === null ? "" : numbers.format(next));
    if (changed && props.onValueChange) props.onValueChange(next);
  }

  function typed(): number | null {
    return text() === (value() === null ? "" : numbers.format(value() as number)) ? value() : numbers.parse(text());
  }

  function settle() {
    var next = typed();
    commit(next === null ? null : clampNumber(next, props.min, props.max));
  }

  function move(by: number) {
    commit(stepNumber(typed(), by, props.min, props.max));
  }

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === "Enter") {
      settle();
      return;
    }
    if (e.key === "ArrowUp") move(step);
    else if (e.key === "ArrowDown") move(-step);
    else if (e.key === "PageUp") move(step * 10);
    else if (e.key === "PageDown") move(-step * 10);
    else return;
    e.preventDefault();
  }

  return (
    <div class={"krate-number-field" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}>
      <button
        class="krate-number-field-step"
        type="button"
        tabIndex={-1}
        aria-label={props.decreaseLabel || "Decrease"}
        disabled={props.disabled || (props.min !== undefined && value() !== null && (value() as number) <= props.min)}
        onClick={() => move(-step)}
      >
        <Icon name="lucide:minus" width="14" height="14" />
      </button>
      <input
        class="krate-input krate-number-field-input"
        type="text"
        role="spinbutton"
        inputMode={props.min !== undefined && props.min >= 0 ? "decimal" : "text"}
        autoComplete="off"
        id={props.id}
        placeholder={props.placeholder}
        disabled={props.disabled}
        required={props.required}
        aria-label={props.label}
        aria-valuemin={props.min}
        aria-valuemax={props.max}
        aria-valuenow={value() === null ? undefined : (value() as number)}
        aria-valuetext={text() || undefined}
        value={text()}
        onInput={(e: Event) => setText((e.target as HTMLInputElement).value)}
        onBlur={settle}
        onKeyDown={handleKeyDown}
      />
      <button
        class="krate-number-field-step"
        type="button"
        tabIndex={-1}
        aria-label={props.increaseLabel || "Increase"}
        disabled={props.disabled || (props.max !== undefined && value() !== null && (value() as number) >= props.max)}
        onClick={() => move(step)}
      >
        <Icon name="lucide:plus" width="14" height="14" />
      </button>
      {props.name ? <input type="hidden" name={props.name} value={value() === null ? "" : String(value())} disabled={props.disabled} /> : null}
    </div>
  );
}
