import './alert-dialog.css';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'destructive';
}

let seq = 0;

export function confirm(options: ConfirmOptions | string): Promise<boolean> {
  if (typeof document === 'undefined') {
    throw new Error('confirm() is client-only: call it from an event handler or onMount, not during server rendering');
  }
  const { title, description, confirmText = 'OK', cancelText = 'Cancel', variant = 'default' } = typeof options === 'string' ? ({ title: options } as ConfirmOptions) : options;
  const id = 'krate-confirm-' + ++seq;
  const dialog = document.createElement('dialog');
  dialog.className = 'krate-alert-dialog-content krate-confirm';
  dialog.setAttribute('role', 'alertdialog');
  dialog.setAttribute('aria-labelledby', id + '-title');

  const add = (parent: HTMLElement, tag: string, name: string, text: string) => {
    const el = document.createElement(tag);
    el.className = 'krate-' + name;
    el.textContent = text;
    parent.appendChild(el);
    return el;
  };
  add(dialog, 'h2', 'alert-dialog-title', title).id = id + '-title';
  if (description) {
    add(dialog, 'p', 'alert-dialog-description', description).id = id + '-description';
    dialog.setAttribute('aria-describedby', id + '-description');
  }
  const actions = add(dialog, 'div', 'confirm-actions', '');

  return new Promise((resolve) => {
    let result = false;
    const button = (name: string, text: string, value: boolean) => {
      const el = add(actions, 'button', 'alert-dialog-' + name, text) as HTMLButtonElement;
      el.type = 'button';
      el.addEventListener('click', () => {
        result = value;
        dialog.close();
      });
      return el;
    };
    const cancel = button('cancel', cancelText, false);
    const action = button('action', confirmText, true);
    action.setAttribute('data-variant', variant);

    dialog.addEventListener('click', (e) => {
      const box = dialog.getBoundingClientRect();
      const inside = e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom;
      if (e.target === dialog && !inside) dialog.close();
    });
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(result);
    });
    document.body.appendChild(dialog);
    dialog.showModal();
    (variant === 'destructive' ? cancel : action).focus();
  });
}
