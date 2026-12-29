import { normalise } from "./filter_ffi.mjs";
import { groupSelectOptions } from "./select_groups_ffi.mjs";
import {
  positionOverlay,
  watchViewport,
  viewportBounds,
} from "./overlays_ffi.mjs";

let next = 0;

export function matchingSuggestions(options, query) {
  query = normalise(query.trim());
  return options.filter(
    (option) =>
      !option.disabled &&
      option.value &&
      normalise(`${option.value} ${option.label}`).includes(query),
  );
}

export function setupAutocompletes(root, signal, select) {
  const doc = root.ownerDocument;
  const view = doc.defaultView;
  if (typeof view.HTMLElement?.prototype.showPopover !== "function")
    return () => {};
  const nativePicker = view.CSS.supports("appearance", "base-select");
  const fallbackSelect = (input) =>
    !nativePicker &&
    input?.matches?.("select") &&
    !input.multiple &&
    input.size <= 1;
  const ready = new Map();
  const attrs = [
    "list",
    "role",
    "aria-autocomplete",
    "aria-expanded",
    "aria-controls",
    "aria-activedescendant",
    "data-aoife-select-ready",
  ];
  const owned = (input) =>
    select
      ? input === select && fallbackSelect(input)
      : (input?.matches?.("input[data-aoife-autocomplete]") ||
          fallbackSelect(input)) &&
        input.closest(".aoife") === root;
  const usable = (input) =>
    owned(input) &&
    !input.matches(":disabled, [readonly]") &&
    !input.closest("[hidden], [inert]");
  let current;
  const element = (tag, className, text = "") => {
    const node = doc.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  const close = () => {
    if (!current) return;
    const { input, popup, status } = current;
    current = undefined;
    if (popup.matches(":popover-open")) popup.hidePopover();
    popup.remove();
    status.remove();
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-controls");
    input.removeAttribute("aria-activedescendant");
  };
  const activate = (index) => {
    if (!current || !current.options.length) return;
    current.index = (index + current.options.length) % current.options.length;
    for (const option of current.popup.querySelectorAll(
      "[data-suggestion-index]",
    )) {
      const offset = Number(option.dataset.suggestionIndex);
      if (fallbackSelect(current.input))
        option.dataset.active = String(offset === current.index);
      else
        option.setAttribute("aria-selected", String(offset === current.index));
      if (offset === current.index) {
        current.input.setAttribute("aria-activedescendant", option.id);
        option.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }
  };
  const choose = (index) => {
    if (!current || !usable(current.input)) return;
    const { input, options } = current;
    if (!options[index]) return;
    if (fallbackSelect(input)) {
      const option = input.options[options[index].index];
      if (
        !option ||
        option.value !== options[index].value ||
        option.matches(":disabled") ||
        option.closest("[hidden]")
      )
        return close();
      input.selectedIndex = options[index].index;
    } else input.value = options[index].value;
    input.dispatchEvent(new view.Event("input", { bubbles: true }));
    input.dispatchEvent(new view.Event("change", { bubbles: true }));
    close();
    input.focus({ preventScroll: true });
  };
  const render = () => {
    if (!current) return;
    const { input, popup, status } = current;
    const select = fallbackSelect(input);
    const list = select
      ? input
      : doc.getElementById(input.dataset.aoifeAutocomplete);
    if (!usable(input) || !input.isConnected || !list) return close();
    const choices = [...list.options]
      .filter((option) => !select || !option.closest("[hidden]"))
      .map((option) => ({
        value: option.value,
        label: option.label || option.textContent.trim(),
        disabled: option.matches(":disabled"),
        group: select ? (option.closest("optgroup")?.label ?? "") : "",
        index: option.index,
      }));
    const visible = select
      ? choices
      : matchingSuggestions(choices, input.value);
    const options = visible.filter((option) => !option.disabled);
    if (
      input.hasAttribute("data-aoife-pages") &&
      options.length === 1 &&
      options[0].value === input.value
    )
      return close();
    const key = JSON.stringify([input.value, input.selectedIndex, visible]);
    if (current.key === key) return;
    current.key = key;
    current.options = options;
    current.index = -1;
    input.removeAttribute("aria-activedescendant");
    let enabledIndex = 0;
    const rows = visible.map((option, index) => {
      const row = element("div", "aoife-autocomplete-option");
      row.id = `${popup.id}-${index}`;
      if (option.disabled) row.setAttribute("aria-disabled", "true");
      else row.dataset.suggestionIndex = String(enabledIndex++);
      row.setAttribute("role", "option");
      row.setAttribute(
        "aria-selected",
        String(select && option.index === input.selectedIndex),
      );
      row.append(
        element(
          "span",
          "aoife-autocomplete-value",
          select ? option.label : option.value,
        ),
      );
      const description =
        !select && option.label !== option.value ? option.label : "";
      if (description)
        row.append(
          element("span", "aoife-autocomplete-description", description),
        );
      return row;
    });
    popup.replaceChildren(
      ...(select ? groupSelectOptions(doc, visible, rows) : rows),
    );
    if (!visible.length) {
      const empty = element(
        "div",
        "aoife-autocomplete-empty",
        select ? "No available options" : "No matching suggestions",
      );
      empty.setAttribute("role", "option");
      empty.setAttribute("aria-disabled", "true");
      popup.append(empty);
    }
    status.textContent = options.length
      ? `${options.length} ${select ? "options" : "suggestions"} available. Use Up and Down to choose.`
      : select
        ? "No available options."
        : "No matching suggestions.";
    if (select) {
      const selected = options.findIndex(
        (option) => option.index === input.selectedIndex,
      );
      if (selected >= 0) activate(selected);
    }
    popup.style.inlineSize = `${input.getBoundingClientRect().width}px`;
    if (popup.matches(":popover-open"))
      positionOverlay(popup, input, view, true);
  };
  const open = (input) => {
    if (!usable(input) || !ready.has(input)) return;
    if (current?.input === input) return render();
    close();
    const popup = element("div", "aoife-popover aoife-autocomplete-popup");
    popup.id = `${root.id}-autocomplete-${++next}`;
    popup.setAttribute("popover", "manual");
    popup.setAttribute("role", "listbox");
    popup.setAttribute(
      "aria-label",
      fallbackSelect(input) ? "Options" : "Suggestions",
    );
    popup.classList.toggle("aoife-select-popup", fallbackSelect(input));
    popup.dir = view.getComputedStyle(input).direction;
    const status = element("span", "sr-only");
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    current = { input, popup, status, options: [], index: -1 };
    popup.addEventListener("mousedown", (event) => event.preventDefault());
    popup.addEventListener("pointermove", (event) => {
      const row = event.target.closest("[data-suggestion-index]");
      if (row) activate(Number(row.dataset.suggestionIndex));
    });
    popup.addEventListener("click", (event) => {
      const row = event.target.closest("[data-suggestion-index]");
      if (row) choose(Number(row.dataset.suggestionIndex));
    });
    (input.closest("dialog, [popover]") ?? root).append(popup, status);
    render();
    if (current?.popup !== popup) return;
    input.setAttribute("aria-controls", popup.id);
    input.setAttribute("aria-expanded", "true");
    popup.showPopover();
    positionOverlay(popup, input, view, true);
    if (current.index >= 0) activate(current.index);
  };
  root.addEventListener(
    "pointerdown",
    (event) => {
      const input = event.target.closest?.("select");
      if (!fallbackSelect(input) || !usable(input)) return;
      event.preventDefault();
      // Firefox needs its embedded window active before the select can take focus.
      view.focus();
      input.focus({ preventScroll: true });
      if (current?.input === input) close();
      else open(input);
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      if (!fallbackSelect(event.target) || !usable(event.target)) return;
      event.preventDefault();
      if (event.detail === 0) {
        view.focus();
        event.target.focus({ preventScroll: true });
        if (current?.input === event.target) close();
        else open(event.target);
      }
    },
    { signal },
  );
  root.addEventListener("reset", () => queueMicrotask(render), { signal });
  for (const type of ["beforetoggle", "close"])
    root.addEventListener(
      type,
      (event) => {
        if (
          current &&
          (type === "close" || event.newState === "closed") &&
          event.target.contains(current.input)
        )
          close();
      },
      { signal, capture: true },
    );
  for (const type of ["input", "compositionend"])
    root.addEventListener(
      type,
      (event) => {
        if (owned(event.target) && !event.isComposing) {
          if (fallbackSelect(event.target)) return render();
          if (event.target.value.trim()) open(event.target);
          else close();
        }
      },
      { signal },
    );
  root.addEventListener(
    "compositionstart",
    (event) => {
      if (owned(event.target)) close();
    },
    { signal },
  );
  root.addEventListener(
    "focusout",
    () =>
      queueMicrotask(() => {
        if (current && doc.activeElement !== current.input) close();
      }),
    { signal },
  );
  view.addEventListener("blur", close, { signal });
  try {
    let host = view.frameElement?.ownerDocument.defaultView;
    while (host) {
      host.document.addEventListener("pointerdown", close, {
        signal,
        capture: true,
      });
      host = host.frameElement?.ownerDocument.defaultView;
    }
  } catch {
    // Cross-origin embeds keep their own focus and viewport dismissal.
  }
  doc.addEventListener(
    "pointerdown",
    (event) => {
      if (
        current &&
        event.target !== current.input &&
        !current.popup.contains(event.target)
      )
        close();
    },
    { signal, capture: true },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      const input = event.target;
      if (!usable(input) || event.isComposing || event.ctrlKey || event.metaKey)
        return;
      const select = fallbackSelect(input);
      const wasOpen = current?.input === input;
      if (
        select &&
        (event.key === "F4" ||
          (event.altKey && ["ArrowDown", "ArrowUp"].includes(event.key)) ||
          (!wasOpen && ["Enter", " "].includes(event.key)))
      ) {
        event.preventDefault();
        event.stopPropagation();
        if (event.key === "ArrowUp" || (wasOpen && event.key === "F4")) close();
        else open(input);
        return;
      }
      if (["ArrowDown", "ArrowUp"].includes(event.key)) {
        open(input);
        if (!current) return;
        event.preventDefault();
        event.stopPropagation();
        const step = event.key === "ArrowDown" ? 1 : -1;
        let target = current.index + step;
        if (current.index < 0)
          target = step > 0 ? 0 : current.options.length - 1;
        else if (!wasOpen && select) target = current.index;
        activate(target);
      } else if (current?.input === input) {
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          close();
        } else if (
          (event.key === "Enter" || (select && event.key === " ")) &&
          (select || current.index >= 0)
        ) {
          event.preventDefault();
          event.stopPropagation();
          choose(current.index);
        } else if (
          ["Home", "End"].includes(event.key) &&
          (select || current.index >= 0)
        ) {
          event.preventDefault();
          event.stopPropagation();
          activate(event.key === "Home" ? 0 : current.options.length - 1);
        } else if (event.key === "Tab") close();
        else if (select && event.key.length === 1 && !event.altKey) {
          event.preventDefault();
          event.stopPropagation();
          const now = Date.now();
          current.search =
            now - (current.typed ?? 0) < 700
              ? (current.search ?? "") + event.key
              : event.key;
          current.typed = now;
          const query = normalise(current.search);
          const repeated = [...query].every((letter) => letter === query[0]);
          const from = repeated ? current.index + 1 : 0;
          for (let offset = 0; offset < current.options.length; offset++) {
            const index = (from + offset) % current.options.length;
            if (
              normalise(current.options[index].label).startsWith(
                repeated ? query[0] : query,
              )
            ) {
              activate(index);
              break;
            }
          }
        }
      }
    },
    { signal, capture: true },
  );
  watchViewport(
    view,
    () => {
      if (current) {
        const bounds = current.input.getBoundingClientRect();
        const area = viewportBounds(view);
        if (
          bounds.bottom <= area.top ||
          bounds.top >= area.bottom ||
          bounds.right <= area.left ||
          bounds.left >= area.right
        )
          return close();
        current.popup.style.inlineSize = `${bounds.width}px`;
        positionOverlay(current.popup, current.input, view, true);
      }
    },
    signal,
  );
  const restore = (input, original) => {
    for (const [name, value] of original) {
      if (value === null) input.removeAttribute(name);
      else input.setAttribute(name, value);
    }
    ready.delete(input);
  };
  signal.addEventListener(
    "abort",
    () => {
      close();
      for (const [input, original] of ready) restore(input, original);
    },
    { once: true },
  );
  return () => {
    if (current && (!current.input.isConnected || !owned(current.input)))
      close();
    for (const [input, original] of ready)
      if (!input.isConnected || !owned(input)) restore(input, original);
    for (const input of select
      ? [select]
      : root.querySelectorAll("input[data-aoife-autocomplete], select")) {
      if (
        !owned(input) ||
        (!fallbackSelect(input) &&
          !doc.getElementById(input.dataset.aoifeAutocomplete))
      )
        continue;
      if (!ready.has(input)) {
        ready.set(
          input,
          attrs.map((name) => [name, input.getAttribute(name)]),
        );
        input.setAttribute("role", "combobox");
        if (!fallbackSelect(input))
          input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-expanded", "false");
        if (fallbackSelect(input)) input.dataset.aoifeSelectReady = "true";
      }
      input.removeAttribute("list");
    }
    render();
  };
}
