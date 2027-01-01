import * as React from "react";
import { createPortal, flushSync } from "react-dom";
import { addons, types, useStorybookState } from "storybook/manager-api";
import { Button as ManagerButton } from "storybook/internal/components";
import { create } from "storybook/theming";
import { nativeColors } from "@pycolors/tokens/native";

// Storybook hardcodes its document-title suffix independently of brandTitle.
// Observe only the title node so story navigation keeps its context and branding.
const titleNode = document.querySelector("title");
function brandDocumentTitle() {
  const branded = document.title.replace(/Storybook$/, "PyColors UI Explorer");
  if (branded !== document.title) document.title = branded;
}
if (titleNode)
  new MutationObserver(brandDocumentTitle).observe(titleNode, {
    childList: true,
    subtree: true,
    characterData: true,
  });
brandDocumentTitle();

const appearance = window.matchMedia("(prefers-color-scheme: dark)");
function applyBrand() {
  const dark = appearance.matches;
  const colors = nativeColors[dark ? "dark" : "light"];
  for (const [name, value] of Object.entries({
    "--pycolors-manager-text": colors.foreground,
    "--pycolors-manager-surface": colors.card,
    "--pycolors-manager-muted": colors.mutedForeground,
    "--pycolors-manager-accent": colors.primary,
    "--pycolors-manager-border": colors.border,
    "--pycolors-manager-hover": colors.accent,
  }))
    document.documentElement.style.setProperty(name, value);
  addons.setConfig({
    theme: create({
      base: dark ? "dark" : "light",
      brandTitle: "PyColors UI Explorer home",
      brandUrl: "./?path=/story/foundations-overview--default",
      brandImage: "./pycolors-symbol.svg",
      brandTarget: "_self",
      colorPrimary: nativeColors.light.primary,
      colorSecondary: colors.primary,
      fontBase: '"PyColors Geist", ui-sans-serif, system-ui, sans-serif',
      appBg: colors.card,
      appContentBg: colors.background,
      appBorderColor: colors.border,
      appBorderRadius: 6,
      textColor: colors.foreground,
      textInverseColor: colors.primaryForeground,
      textMutedColor: colors.mutedForeground,
      barBg: colors.background,
      barTextColor: colors.mutedForeground,
      barHoverColor: colors.foreground,
      barSelectedColor: colors.primary,
      buttonBg: colors.card,
      buttonBorder: colors.border,
      inputBg: colors.background,
      inputBorder: colors.borderStrong,
      inputTextColor: colors.foreground,
      inputBorderRadius: 6,
    }),
    sidebar: { collapsedRoots: ["ui"] },
    layoutCustomisations: {
      showPanel: (state, defaultValue) =>
        state.storyId === "foundations-overview--default"
          ? false
          : defaultValue,
    },
  });
}
applyBrand();
appearance.addEventListener("change", applyBrand);

function ResourceNavigation({
  docs,
  id,
  onDismiss,
  trigger,
}: {
  docs: string;
  id: string;
  onDismiss: () => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  const firstLink = React.useRef<HTMLAnchorElement>(null);
  const lastLink = React.useRef<HTMLAnchorElement>(null);
  const menu = React.useRef<HTMLElement>(null);
  React.useLayoutEffect(() => {
    const nav = menu.current;
    const button = trigger.current;
    if (!nav || !button) return;
    // The native popover keeps the canvas interactive. Storybook 11's modal
    // popover intercepts the first click into the preview iframe.
    nav.showPopover();
    const position = () => {
      const rect = button.getBoundingClientRect();
      nav.style.top = `${rect.bottom + 8}px`;
      const center = rect.left + (rect.width - nav.offsetWidth) / 2;
      nav.style.left = `${Math.max(16, Math.min(center, innerWidth - nav.offsetWidth - 16))}px`;
    };
    const syncVisibility = () => {
      if (!nav.matches(":popover-open")) onDismiss();
    };
    position();
    firstLink.current?.focus();
    nav.addEventListener("toggle", syncVisibility);
    window.addEventListener("resize", position);
    window.addEventListener("blur", onDismiss);
    return () => {
      nav.removeEventListener("toggle", syncVisibility);
      window.removeEventListener("resize", position);
      window.removeEventListener("blur", onDismiss);
    };
  }, [onDismiss, trigger]);

  const resources = [
    {
      label: "Docs",
      href: docs,
      description: "Usage, accessibility and examples.",
    },
    {
      label: "Install",
      href: "https://pycolors.io/docs/ui/installation",
      description: "Set up the public packages and styles.",
    },
    {
      label: "PyColors UI",
      href: "https://pycolors.io/ui",
      description: "Explore the design system.",
    },
    {
      label: "Starter Free",
      href: "https://pycolors.io/starters/free",
      description: "Start with a complete SaaS interface.",
    },
  ];

  return (
    <nav
      ref={menu}
      popover="auto"
      id={id}
      aria-label="PyColors UI Explorer resources"
      className="pycolors-resource-nav"
      onKeyDown={(event) => {
        if (event.key === "Tab") {
          event.stopPropagation();
          const leavingBackwards =
            event.shiftKey && event.target === firstLink.current;
          const leavingForwards =
            !event.shiftKey && event.target === lastLink.current;
          if (leavingBackwards || leavingForwards) {
            if (leavingBackwards) event.preventDefault();
            // Remove the links before Tab advances from the restored trigger.
            flushSync(onDismiss);
            trigger.current?.focus();
          }
          return;
        }
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onDismiss();
        trigger.current?.focus();
      }}
    >
      <p className="pycolors-resource-heading">Explore with PyColors</p>
      {resources.map(({ label, href, description }, index) => (
        <a
          key={label}
          ref={
            index === 0
              ? firstLink
              : index === resources.length - 1
                ? lastLink
                : undefined
          }
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          aria-describedby={`${id}-${index}`}
          className="pycolors-resource-link"
        >
          <span className="pycolors-resource-copy">
            <span className="pycolors-resource-label">{label}</span>
            <span
              id={`${id}-${index}`}
              className="pycolors-resource-description"
            >
              {description}
              <span className="pycolors-sr-only"> Opens in a new tab.</span>
            </span>
          </span>
          <span className="pycolors-resource-arrow" aria-hidden="true">
            ↗
          </span>
        </a>
      ))}
    </nav>
  );
}

function DocumentationLinks() {
  const { storyId } = useStorybookState();
  const family = /^components-([a-z-]+)--/.exec(storyId ?? "")?.[1];
  const docs = `https://pycolors.io/docs/ui${family ? `/${family}` : ""}`;
  const id = React.useId();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [open, setOpen] = React.useState(false);
  const dismiss = React.useCallback(() => setOpen(false), []);
  return (
    <>
      <ManagerButton
        ref={trigger}
        variant="ghost"
        ariaLabel="UI Explorer"
        disableAllTooltips
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        className="pycolors-resource-trigger"
      >
        <span className="pycolors-resource-trigger-full">UI Explorer</span>
        <span className="pycolors-resource-trigger-compact" aria-hidden="true">
          UI
        </span>
        <span aria-hidden="true" className="pycolors-resource-chevron">
          ⌄
        </span>
      </ManagerButton>
      {/* Keep the links outside the toolbar’s roving tab order. */}
      {open &&
        createPortal(
          <ResourceNavigation
            docs={docs}
            id={id}
            onDismiss={dismiss}
            trigger={trigger}
          />,
          document.body,
        )}
    </>
  );
}
addons.register("pycolors/resources", () => {
  addons.add("pycolors/resources/links", {
    type: types.TOOL,
    title: "PyColors resources",
    render: DocumentationLinks,
  });
});
