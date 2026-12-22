import './input.css';

export interface InputProps {
  type?: string;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  autocomplete?: string;
  autofocus?: boolean;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  title?: string;
  inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
  accept?: string;
  multiple?: boolean;
  list?: string;
  form?: string;
  class?: string;
  className?: string;
  onInput?: (e: Event) => void;
  onChange?: (e: Event) => void;
  onFocus?: (e: FocusEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  [attribute: `aria-${string}` | `data-${string}`]: string | number | boolean | undefined;
}

export function Input({ type, class: extra, className, readonly, readOnly, ...rest }: InputProps) {
  return (
    <input
      {...rest}
      class={"krate-input" + (extra ? " " + extra : "") + (className ? " " + className : "")}
      type={type || "text"}
      readOnly={readonly || readOnly}
    />
  );
}
