import './theme-toggle.css';
import { useId } from 'react';
import { themeScript, type ThemeChoice } from './theme-script';

export type { ThemeChoice } from './theme-script';

export interface ThemeScriptProps {
  storageKey?: string;
  defaultTheme?: ThemeChoice;
}

export function ThemeScript(props: ThemeScriptProps) {
  return (
    <Head>
      <script data-krate-once="krate-theme">{themeScript(props.storageKey || 'theme', props.defaultTheme || 'system')}</script>
    </Head>
  );
}

export interface ThemeToggleProps extends ThemeScriptProps {
  label?: string;
  lightLabel?: string;
  darkLabel?: string;
  systemLabel?: string;
  id?: string;
  class?: string;
  className?: string;
}

export function ThemeToggle(props: ThemeToggleProps) {
  var generatedId = useId();
  var name = "krate-theme-" + (props.id || generatedId);
  return (
    <div
      class={"krate-theme-toggle" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}
      id={props.id}
      role="radiogroup"
      aria-label={props.label || "Theme"}
      data-krate-theme="true"
    >
      <ThemeScript storageKey={props.storageKey} defaultTheme={props.defaultTheme} />
      <label class="krate-theme-option" data-value="light" title={props.lightLabel || "Light"}>
        <input type="radio" name={name} value="light" aria-label={props.lightLabel || "Light"} />
        <Icon name="lucide:sun" width="16" height="16" />
      </label>
      <label class="krate-theme-option" data-value="dark" title={props.darkLabel || "Dark"}>
        <input type="radio" name={name} value="dark" aria-label={props.darkLabel || "Dark"} />
        <Icon name="lucide:moon" width="16" height="16" />
      </label>
      <label class="krate-theme-option" data-value="system" title={props.systemLabel || "System"}>
        <input type="radio" name={name} value="system" aria-label={props.systemLabel || "System"} />
        <Icon name="lucide:monitor" width="16" height="16" />
      </label>
    </div>
  );
}
