import './file-upload.css';
import { createSignal, onCleanup } from '@krate/runtime';
import { useId } from 'react';
import { checkFiles, formatBytes } from './file-check';

export interface FileUploadProps {
  name?: string;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  label?: string;
  hint?: string;
  disabled?: boolean;
  required?: boolean;
  onFilesChange?: (files: File[]) => void;
  onReject?: (errors: string[]) => void;
  id?: string;
  class?: string;
  className?: string;
}

interface Picked {
  key: number;
  file: File;
  preview: string;
}

export function FileUpload(props: FileUploadProps) {
  var generatedId = useId();
  var inputId = props.id || "krate-file-" + generatedId;
  var [picked, setPicked] = createSignal<Picked[]>([]);
  var [errors, setErrors] = createSignal<string[]>([]);
  var [over, setOver] = createSignal(false);
  var input: HTMLInputElement | null = null;
  var nextKey = 0;

  function release(items: Picked[]) {
    items.forEach(function (item) {
      if (item.preview) URL.revokeObjectURL(item.preview);
    });
  }

  onCleanup(function () {
    release(picked());
  });

  function update(items: Picked[]) {
    setPicked(items);
    if (input) {
      var transfer = new DataTransfer();
      items.forEach(function (item) { transfer.items.add(item.file); });
      input.files = transfer.files;
    }
    if (props.onFilesChange) props.onFilesChange(items.map(function (item) { return item.file; }));
  }

  function add(files: File[]) {
    if (props.disabled || files.length === 0) return;
    var held = props.multiple ? picked() : [];
    var result = checkFiles(files, held.length, {
      accept: props.accept,
      maxSize: props.maxSize,
      maxFiles: props.multiple ? props.maxFiles : 1,
    });
    setErrors(result.errors);
    if (result.errors.length > 0 && props.onReject) props.onReject(result.errors);
    if (result.accepted.length === 0) {
      update(picked());
      return;
    }
    if (!props.multiple) release(picked());
    update(held.concat(result.accepted.map(function (file) {
      return { key: nextKey++, file, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : "" };
    })));
  }

  function remove(key: number) {
    release(picked().filter(function (item) { return item.key === key; }));
    setErrors([]);
    update(picked().filter(function (item) { return item.key !== key; }));
    if (input) input.focus();
  }

  function handleDrag(e: DragEvent) {
    e.preventDefault();
    if (!props.disabled) setOver(true);
  }

  function handleDragLeave(e: DragEvent) {
    var next = e.relatedTarget as Node | null;
    if (!next || !(e.currentTarget as HTMLElement).contains(next)) setOver(false);
  }

  function handleDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    add(Array.from(e.dataTransfer ? e.dataTransfer.files : []));
  }

  return (
    <div class={"krate-file-upload" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}>
      <label
        class="krate-file-upload-zone"
        htmlFor={inputId}
        data-over={over() ? "true" : undefined}
        data-disabled={props.disabled ? "true" : undefined}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          class="krate-file-upload-input"
          type="file"
          id={inputId}
          name={props.name}
          accept={props.accept}
          multiple={props.multiple}
          disabled={props.disabled}
          required={props.required}
          ref={function (el: Element) { input = el as HTMLInputElement; }}
          onChange={(e: Event) => add(Array.from((e.target as HTMLInputElement).files || []))}
        />
        <Icon name="lucide:upload" width="20" height="20" />
        <span class="krate-file-upload-label">{props.label || "Choose files or drop them here"}</span>
        {props.hint ? <span class="krate-file-upload-hint">{props.hint}</span> : null}
      </label>
      <div class="krate-file-upload-errors" role="alert">
        {errors().map((message) => (
          <p key={message}>{message}</p>
        ))}
      </div>
      {picked().length > 0 ? (
        <ul class="krate-file-upload-list">
          {picked().map((item) => (
            <li key={item.key} class="krate-file-upload-item">
              {item.preview ? <img class="krate-file-upload-preview" src={item.preview} alt="" /> : <span class="krate-file-upload-preview"><Icon name="lucide:file" width="18" height="18" /></span>}
              <span class="krate-file-upload-name">{item.file.name}</span>
              <span class="krate-file-upload-size">{formatBytes(item.file.size)}</span>
              <button class="krate-file-upload-remove" type="button" aria-label={"Remove " + item.file.name} onClick={() => remove(item.key)}>
                <Icon name="lucide:x" width="16" height="16" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
