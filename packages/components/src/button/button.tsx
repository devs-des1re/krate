import './button.css';
import { Slot } from '@krate/runtime';

export interface ButtonProps {
  children?: any;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  asChild?: boolean;
  class?: string;
  'aria-label'?: string;
  onClick?: (e: MouseEvent) => void;
}

export function Button(props: ButtonProps) {
  var variant = props.variant || "primary";
  var size = props.size || "md";
  var type = props.type || "button";

  var className = "krate-button krate-button-" + variant + " krate-button-" + size;
  if (props.class) className += " " + props.class;

  if (props.asChild) {
    return <Slot class={className}>{props.children}</Slot>;
  }

  function guard(e: MouseEvent) {
    if (props.loading) {
      e.preventDefault();
      e.stopPropagation();
    } else if (props.onClick) {
      props.onClick(e);
    }
  }

  return (
    <button
      class={className}
      type={type}
      disabled={props.disabled}
      aria-label={props['aria-label']}
      aria-busy={props.loading ? "true" : undefined}
      aria-disabled={props.loading ? "true" : undefined}
      onClick={props.loading === undefined ? props.onClick : guard}
    >
      {props.loading ? <span class="krate-button-spinner" aria-hidden="true" /> : null}
      {props.children}
    </button>
  );
}
