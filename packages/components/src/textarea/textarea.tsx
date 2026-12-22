import './textarea.css';

export interface TextareaProps {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  name?: string;
  id?: string;
  rows?: number;
  cols?: number;
  disabled?: boolean;
  required?: boolean;
  readonly?: boolean;
  readOnly?: boolean;
  autocomplete?: string;
  autofocus?: boolean;
  spellcheck?: boolean;
  minLength?: number;
  maxLength?: number;
  wrap?: 'soft' | 'hard';
  title?: string;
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

export function Textarea({ rows, class: extra, className, readonly, readOnly, ...rest }: TextareaProps) {
  return (
    <textarea
      {...rest}
      class={"krate-textarea" + (extra ? " " + extra : "") + (className ? " " + className : "")}
      rows={rows || 3}
      readOnly={readonly || readOnly}
    />
  );
}
