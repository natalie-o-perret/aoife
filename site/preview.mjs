import {
  mount,
  mountResponsive,
  watchViewport,
} from "../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/browser_ffi.mjs";
import { validateProperties } from "./catalogue-properties.mjs";
import { responsiveFrames } from "./preview-frames.mjs";
import { applyPalette, validColour, validPrimary } from "./palette.mjs";
import { applySurface } from "./surface-palette.mjs";
import { validTechnology } from "./technologies.mjs";

// Framework hosts own state and lifecycle. They stay lazy so Lustre previews load nothing extra.
const hosts = {
  vanilla: () => import("../examples/catalogue/hosts/vanilla.mjs"),
  react: () => import("../examples/catalogue/hosts/react.tsx"),
  reagent: () => import("../adapters/reagent/dist/catalogue/reagent.js"),
  vue: () => import("../examples/catalogue/hosts/vue.ts"),
  angular: () => import("../examples/catalogue/hosts/angular/main.ts"),
};

const parameters = new URLSearchParams(location.search);
const id = parameters.get("component");
const technology = validTechnology(parameters.get("tech"))
  ? parameters.get("tech")
  : "lustre";
let theme = parameters.get("theme") === "dark" ? "dark" : "light";
let direction = parameters.get("dir") === "rtl" ? "rtl" : "ltr";
const styles = ["rounded", "square", "playful", "fantasy"];
let style = styles.includes(parameters.get("style"))
  ? parameters.get("style")
  : "rounded";
let primary = validPrimary(parameters.get("primary"))
  ? parameters.get("primary")
  : "";
let secondary = validColour(parameters.get("secondary"))
  ? parameters.get("secondary")
  : "";
let surface = validColour(parameters.get("surface"))
  ? parameters.get("surface")
  : "";
let ripple = parameters.get("ripple") === "true";
const disposers = [];
if (parent !== window) disposers.push(responsiveFrames(window));
let properties = [];
const settings = () => {
  if (document.documentElement.dir !== direction)
    document.documentElement.dir = direction;
  const root = document.getElementById("demo-root");
  if (root) {
    for (const target of [root, ...root.querySelectorAll(".app-layout")]) {
      for (const [name, value] of [
        ["theme", theme],
        ["style", style],
        ["meridianRipples", String(ripple)],
      ])
        if (target.dataset[name] !== value) target.dataset[name] = value;
      applySurface(target, surface);
      applyPalette(target, primary, secondary);
    }
    document
      .getElementById("layout-demo")
      ?.dispatchEvent(
        new CustomEvent("meridian-layout-theme", { detail: theme === "dark" }),
      );
  }
};
const notify = (data) => {
  if (parent !== window)
    parent.postMessage({ component: id, ...data }, location.origin);
};
addEventListener("message", (event) => {
  if (event.origin !== location.origin || event.source !== parent) return;
  if (event.data?.type === "meridian-viewport") {
    requestAnimationFrame(() => dispatchEvent(new Event("resize")));
    return;
  }
  if (
    event.data?.type === "meridian-properties" &&
    event.data.component === id
  ) {
    const values = validateProperties(properties, event.data.values);
    if (values) {
      document.getElementById("demo-root")?.dispatchEvent(
        new CustomEvent("meridian-properties", {
          bubbles: true,
          detail: values,
        }),
      );
      requestAnimationFrame(() => {
        const root = document.getElementById("demo-root");
        if (root)
          notify({
            type: "meridian-configured",
            height: Math.ceil(root.getBoundingClientRect().height),
          });
      });
    }
    return;
  }
  if (event.data?.type !== "meridian-settings") return;
  theme = event.data.theme === "dark" ? "dark" : "light";
  direction = event.data.direction === "rtl" ? "rtl" : "ltr";
  style = styles.includes(event.data.style) ? event.data.style : "rounded";
  primary = validPrimary(event.data.primary) ? event.data.primary : "";
  secondary = validColour(event.data.secondary) ? event.data.secondary : "";
  surface = validColour(event.data.surface) ? event.data.surface : "";
  ripple = event.data.ripple === true;
  settings();
  if (document.documentElement.dataset.ready)
    queueMicrotask(() =>
      notify({
        type: "meridian-ready",
        theme,
        direction,
        style,
        primary,
        secondary,
        surface,
        ripple,
        height: Math.ceil(
          document.getElementById("demo-root").getBoundingClientRect().height,
        ),
      }),
    );
});
// Framework renderers commit after start returns, so wait for the example root.
const rendered = () =>
  new Promise((resolve, reject) => {
    let frames = 0;
    const check = () => {
      if (document.getElementById("demo-root")) resolve();
      else if (++frames > 300) reject(new Error("The example did not render."));
      else requestAnimationFrame(check);
    };
    check();
  });
addEventListener("pagehide", (event) => {
  if (!event.persisted) for (const dispose of disposers) dispose();
});

try {
  const response = await fetch("./catalogue.json");
  if (!response.ok) throw new Error("The catalogue could not be loaded.");
  const entries = await response.json();
  const entry = entries.find((entry) => entry.id === id);
  if (!entry) throw new Error("This example could not be found.");
  properties = entry.properties;
  document.title = `${entry.name} - Meridian UI example`;
  document.documentElement.dataset.technology = technology;
  const module = await import(
    `../examples/catalogue/build/dev/javascript/meridian_catalogue/catalogue/${entry.family}.mjs`
  );
  if (technology === "lustre") module.start(id);
  else {
    const host = document.createElement("div");
    document.getElementById("demo").replaceChildren(host);
    const { start } = await hosts[technology]();
    disposers.push(await start(host, module.example(id)));
    await rendered();
  }
  settings();
  const viewport = (mobile) =>
    document
      .getElementById("layout-demo")
      ?.dispatchEvent(
        new CustomEvent("meridian-layout-viewport", { detail: mobile }),
      );
  // Framework views already own widgets and tooltips, so skip the whole-root enhancer.
  if (technology !== "lustre") {
    if (id === "applayout")
      disposers.push(watchViewport("layout-demo", viewport));
  } else if (id === "applayout") {
    disposers.push(mountResponsive("layout-demo", () => {}, viewport));
  } else {
    disposers.push(
      mount(
        "demo-root",
        () => {},
        () => {},
      ),
    );
  }
  // Pack stylesheets map icon names to their lazily loaded SVG files.
  if (id === "icons")
    for (const pack of ["tabler", "emoji"]) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = `./icon-packs/${pack}.css`;
      document.head.append(link);
    }
  if (id === "inputmask") {
    const { mount } =
      await import("../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/mask_ffi.mjs");
    disposers.push(mount("telephone"));
  }
  if (id === "charts") {
    const { mount } =
      await import("../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/charts_ffi.mjs");
    disposers.push(mount("requests-chart"));
  }
  if (id === "scheduler") {
    const { mount } =
      await import("../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/scheduler_ffi.mjs");
    disposers.push(mount("project-calendar"));
  }
  if (id === "texteditor") {
    const { mount } =
      await import("../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/editor_ffi.mjs");
    disposers.push(mount("project-notes"));
  }
  if (id === "codeeditor") {
    const { mount } =
      await import("../examples/catalogue/build/dev/javascript/meridian_ui/meridian_ui/code_editor_ffi.mjs");
    disposers.push(mount("project-code"));
  }
  const root = document.getElementById("demo-root");
  // The layout example toggles its own theme. Its colours depend on the panel.
  const layoutThemes = new MutationObserver((records) => {
    for (const { target } of records)
      if (target.matches(".app-layout")) {
        applySurface(target, surface);
        applyPalette(target, primary, secondary);
      }
  });
  layoutThemes.observe(root, {
    subtree: true,
    attributeFilter: ["data-theme"],
  });
  disposers.push(() => layoutThemes.disconnect());
  let overlayOpen = false;
  let dialogOpen = false;
  const reportOverlay = () => {
    const open = Boolean(
      root.querySelector(
        'dialog[open], [popover]:popover-open:not([role="tooltip"])',
      ),
    );
    const dialog = Boolean(root.querySelector("dialog[open]"));
    if (open === overlayOpen && dialog === dialogOpen) return;
    overlayOpen = open;
    dialogOpen = dialog;
    notify({ type: "meridian-overlay", open, dialog });
  };
  const overlays = new MutationObserver(reportOverlay);
  overlays.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["open"],
  });
  root.addEventListener("toggle", reportOverlay, true);
  disposers.push(() => {
    overlays.disconnect();
    root.removeEventListener("toggle", reportOverlay, true);
  });
  reportOverlay();
  await document.fonts.ready;
  const height = () => Math.ceil(root.getBoundingClientRect().height);
  const observer = new ResizeObserver(() =>
    notify({
      type: "meridian-height",
      height: height(),
    }),
  );
  observer.observe(root);
  disposers.push(() => observer.disconnect());
  document.documentElement.dataset.ready = id;
  notify({
    type: "meridian-ready",
    theme,
    direction,
    style,
    primary,
    secondary,
    surface,
    ripple,
    height: height(),
  });
} catch (error) {
  const message = document.createElement("p");
  message.setAttribute("role", "alert");
  message.textContent = error.message;
  document.getElementById("demo").replaceChildren(message);
  document.documentElement.dataset.error = "true";
  notify({ type: "meridian-error" });
  console.error(error);
}
