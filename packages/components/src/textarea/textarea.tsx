import './textarea.css';
import { useId } from 'react';
import { TEXTAREA_SCRIPT } from './textarea-script';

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
  autoGrow?: boolean;
  showCount?: boolean;
  class?: string;
  className?: string;
  onInput?: (e: Event) => void;
  onChange?: (e: Event) => void;
  onFocus?: (e: FocusEvent) => void;
  onBlur?: (e: FocusEvent) => void;
  onKeyDown?: (e: KeyboardEvent) => void;
  [attribute: `aria-${string}` | `data-${string}`]: string | number | boolean | undefined;
}

export function Textarea({ rows, class: extra, className, readonly, readOnly, autoGrow, showCount, ...rest }: TextareaProps) {
  var generatedId = useId();
  var countId = showCount ? "krate-count-" + (rest.id || generatedId) : undefined;
  var describedBy = rest['aria-describedby'] as string | undefined;
  var field = (
    <textarea
      {...rest}
      aria-describedby={countId ? (describedBy ? describedBy + " " : "") + countId : describedBy}
      data-autogrow={autoGrow ? "true" : undefined}
      style={autoGrow ? "--krate-rows: " + (rows || 3) : undefined}
      data-count={countId}
      class={"krate-textarea" + (extra ? " " + extra : "") + (className ? " " + className : "")}
      rows={rows || 3}
      readOnly={readonly || readOnly}
    />
  );
  if (!autoGrow && !showCount) return field;
  return (
    <div class="krate-textarea-field">
      <Head>
        <script data-krate-once="krate-textarea">{TEXTAREA_SCRIPT}</script>
      </Head>
      {field}
      {showCount ? <span class="krate-textarea-count" id={countId}>{(rest.value === undefined ? rest.defaultValue || "" : rest.value).length + (rest.maxLength ? " / " + rest.maxLength : "")}</span> : null}
    </div>
  );
}
