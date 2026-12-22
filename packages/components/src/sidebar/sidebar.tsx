import './sidebar.css';
import { useId } from 'react';
import { sidebarScript } from './sidebar-script';

export interface SidebarProps {
  brand?: any;
  profile?: any;
  label?: string;
  menuLabel?: string;
  closeLabel?: string;
  collapseLabel?: string;
  defaultCollapsed?: boolean;
  storageKey?: string;
  id?: string;
  class?: string;
  className?: string;
  children?: any;
}

export function Sidebar(props: SidebarProps) {
  var generatedId = useId();
  var panelId = (props.id || "krate-sidebar-" + generatedId) + "-panel";
  var label = props.label || "Main navigation";
  return (
    <div class={"krate-sidebar" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")} id={props.id} data-krate-sidebar="true">
      <Head>
        <script data-krate-once="krate-sidebar">{sidebarScript(props.storageKey || "krate-sidebar", !!props.defaultCollapsed)}</script>
      </Head>
      <div class="krate-sidebar-header">
        <button class="krate-sidebar-button krate-sidebar-menu" type="button" data-sidebar-menu="true" aria-label={props.menuLabel || "Open menu"} aria-expanded="false" aria-controls={panelId}>
          <Icon name="lucide:menu" width="20" height="20" />
        </button>
        <div class="krate-sidebar-brand">{props.brand}</div>
        <button class="krate-sidebar-button krate-sidebar-collapse" type="button" data-sidebar-collapse="true" aria-label={props.collapseLabel || "Sidebar"} aria-expanded="true" aria-controls={panelId}>
          <Icon name="lucide:panel-left" width="18" height="18" />
        </button>
      </div>
      <div class="krate-sidebar-panel" id={panelId} data-sidebar-panel="true" data-label={label}>
        <button class="krate-sidebar-button krate-sidebar-close" type="button" data-sidebar-close="true" aria-label={props.closeLabel || "Close menu"}>
          <Icon name="lucide:x" width="20" height="20" />
        </button>
        <nav class="krate-sidebar-nav" aria-label={label}>{props.children}</nav>
        {props.profile ? <div class="krate-sidebar-footer">{props.profile}</div> : null}
      </div>
    </div>
  );
}

export interface SidebarLayoutProps {
  class?: string;
  className?: string;
  children?: any;
}

/** @deprecated Use `Sidebar.Layout` instead. */
export function SidebarLayout(props: SidebarLayoutProps) {
  return <div class={"krate-sidebar-layout" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}>{props.children}</div>;
}

export interface SidebarGroupProps {
  label?: string;
  children?: any;
}

/** @deprecated Use `Sidebar.Group` instead. */
export function SidebarGroup(props: SidebarGroupProps) {
  return (
    <div class="krate-sidebar-group" role="group" aria-label={props.label}>
      {props.label ? <div class="krate-sidebar-group-label" aria-hidden="true">{props.label}</div> : null}
      {props.children}
    </div>
  );
}

export interface SidebarLinkProps {
  href: string;
  label: string;
  icon?: string;
  active?: boolean;
  class?: string;
  className?: string;
  children?: any;
}

/** @deprecated Use `Sidebar.Link` instead. */
export function SidebarLink(props: SidebarLinkProps) {
  return (
    <Link
      class={"krate-sidebar-link" + (props.class ? " " + props.class : "") + (props.className ? " " + props.className : "")}
      href={props.href}
      title={props.label}
      aria-current={props.active ? "page" : undefined}
    >
      {props.icon ? <Icon name={props.icon} width="18" height="18" /> : null}
      <span class="krate-sidebar-label">{props.label}</span>
      {props.children ? <span class="krate-sidebar-extra">{props.children}</span> : null}
    </Link>
  );
}

export interface SidebarProfileProps {
  name: string;
  detail?: string;
  avatar?: string;
  children?: any;
}

/** @deprecated Use `Sidebar.Profile` instead. */
export function SidebarProfile(props: SidebarProfileProps) {
  return (
    <div class="krate-sidebar-profile">
      <span class="krate-sidebar-avatar" title={props.name}>
        {props.avatar ? <img src={props.avatar} alt="" width="32" height="32" /> : <span aria-hidden="true">{props.name.slice(0, 1).toUpperCase()}</span>}
      </span>
      <span class="krate-sidebar-person">
        <span class="krate-sidebar-name">{props.name}</span>
        {props.detail ? <span class="krate-sidebar-detail">{props.detail}</span> : null}
      </span>
      {props.children ? <span class="krate-sidebar-actions">{props.children}</span> : null}
    </div>
  );
}

export interface Sidebar {
  Layout: typeof SidebarLayout;
  Group: typeof SidebarGroup;
  Link: typeof SidebarLink;
  Profile: typeof SidebarProfile;
}

Sidebar.Layout = SidebarLayout;
Sidebar.Group = SidebarGroup;
Sidebar.Link = SidebarLink;
Sidebar.Profile = SidebarProfile;
