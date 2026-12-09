import { mount } from "@meridian-ui/core/legacy";
import { controls } from "./controls.mjs";
import { widgets } from "./widgets.mjs";

const root = document.createElement("main");
root.id = "vanilla-example";
root.className = "meridian-ui example";
root.dataset.theme = "light";
root.innerHTML = controls + widgets;
document.getElementById("app").append(root);
const widgetSection = root.querySelector(".widgets");
const dialog = root.querySelector("dialog");
root.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  switch (target.dataset.action) {
    case "theme":
      root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
      break;
    case "increment":
      root.querySelector("output").value = String(
        Number(root.querySelector("output").value) + 1,
      );
      break;
    case "open":
      dialog.dataset.open = "true";
      break;
    case "close":
      dialog.dataset.open = "false";
      break;
  }
  if (target.dataset.tab) {
    for (const tab of root.querySelectorAll("[role=tab]"))
      tab.setAttribute("aria-selected", String(tab === target));
    for (const panel of root.querySelectorAll("[role=tabpanel]"))
      panel.hidden = panel.id !== target.getAttribute("aria-controls");
  }
});
root.addEventListener("change", (event) => {
  if (event.target.dataset.action === "widgets") {
    if (event.target.checked) root.append(widgetSection);
    else {
      dialog.dataset.open = "false";
      if (dialog.open) dialog.close();
      widgetSection.remove();
    }
  }
});
dialog.addEventListener("meridian-close", () => {
  dialog.dataset.open = "false";
});
const dispose = mount(
  root.id,
  () => {},
  () => {},
);
addEventListener("pagehide", dispose, { once: true });
