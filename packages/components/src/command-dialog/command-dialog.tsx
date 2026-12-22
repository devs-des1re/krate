import './command-dialog.css';
import { createSignal, onCleanup, onMount } from '@krate/runtime';
import { Command, type CommandItem } from '../command/command';

export interface CommandDialogProps {
  items: CommandItem[];
  onSelect?: (value: string) => void;
  hotkey?: string | false;
  label?: string;
  triggerLabel?: string;
  placeholder?: string;
  emptyText?: string;
  id?: string;
  class?: string;
  className?: string;
}

export function CommandDialog(props: CommandDialogProps) {
  var [open, setOpen] = createSignal(false);
  var dialog: HTMLDialogElement | null = null;
  var hotkey = props.hotkey === undefined ? "k" : props.hotkey;
  var label = props.label || "Command palette";

  function show() {
    if (!dialog || dialog.open) return;
    setOpen(true);
    dialog.showModal();
    requestAnimationFrame(function () {
      var input = dialog ? dialog.querySelector("input") : null;
      if (input) input.focus();
    });
  }

  function close() {
    if (dialog && dialog.open) dialog.close();
  }

  function choose(value: string) {
    close();
    if (props.onSelect) props.onSelect(value);
  }

  onMount(function () {
    function onKeyDown(e: KeyboardEvent) {
      if (!hotkey || e.isComposing || e.altKey || e.shiftKey || !(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== hotkey) return;
      e.preventDefault();
      if (dialog && dialog.open) close();
      else show();
    }
    document.addEventListener("keydown", onKeyDown);
    onCleanup(function () {
      document.removeEventListener("keydown", onKeyDown);
    });
  });

  return (
    <div class={"krate-command-dialog" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")} id={props.id}>
      {props.triggerLabel ? (
        <button
          class="krate-command-dialog-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-keyshortcuts={hotkey ? "Control+" + hotkey.toUpperCase() + " Meta+" + hotkey.toUpperCase() : undefined}
          onClick={show}
        >
          <Icon name="lucide:search" width="14" height="14" />
          <span>{props.triggerLabel}</span>
          {hotkey ? <kbd class="krate-command-dialog-key" aria-hidden="true">{"Ctrl " + hotkey.toUpperCase()}</kbd> : null}
        </button>
      ) : null}
      <dialog
        class="krate-command-dialog-panel"
        aria-label={label}
        ref={function (el: Element) { dialog = el as HTMLDialogElement; }}
        onClose={() => setOpen(false)}
        onClick={(e: MouseEvent) => { if (e.target === dialog) close(); }}
      >
        {open() ? <Command items={props.items} label={label} placeholder={props.placeholder} emptyText={props.emptyText} onSelect={choose} /> : null}
      </dialog>
    </div>
  );
}
