const tabs = [
  { value: "first", label: "First" },
  { value: "disabled", label: "Disabled", disabled: true },
  { value: "second", label: "Second" },
];

export const widgets = `
<section class="widgets panel aoife-card">
  <div class="aoife-tabs" id="example-tabs">
    <div class="aoife-tab-list" role="tablist" aria-label="Example tabs"
         data-aoife-keys="tabs" data-activation="automatic">
      ${tabs
        .map(
          ({ value, label, disabled }) => `
        <button type="button" class="button aoife-tab" role="tab"
                id="example-tabs-tab-${value}" aria-controls="example-tabs-panel-${value}"
                aria-selected="${value === "first"}" tabindex="${value === "first" ? 0 : -1}"
                data-aoife-item="true" data-tab="${value}" ${disabled ? "disabled" : ""}>${label}</button>`,
        )
        .join("")}
    </div>
    <div class="aoife-tab-panels">
      ${tabs
        .map(
          ({ value, label }) => `
        <div class="aoife-tab-panel" role="tabpanel" tabindex="0"
             id="example-tabs-panel-${value}" aria-labelledby="example-tabs-tab-${value}"
             ${value === "first" ? "" : "hidden"}>${label} panel</div>`,
        )
        .join("")}
    </div>
  </div>
  <button type="button" class="button" data-action="open" data-aoife-opener="example-dialog">Open dialog</button>
  <dialog class="aoife-dialog" id="example-dialog" data-aoife-overlay="dialog"
          data-open="false" data-modal="true" aria-labelledby="example-dialog-title">
    <header class="aoife-dialog-header"><h2 id="example-dialog-title">Example dialog</h2>
      <button type="button" class="icon-button" aria-label="Close Example dialog" data-action="close">×</button>
    </header>
    <div class="aoife-dialog-content"><button type="button" class="button primary-button" data-action="close">Confirm</button></div>
  </dialog>
</section>`;
