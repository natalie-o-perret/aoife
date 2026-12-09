const tabs = [
  { value: "first", label: "First" },
  { value: "disabled", label: "Disabled", disabled: true },
  { value: "second", label: "Second" },
];

export const widgets = `
<section class="widgets panel meridian-card">
  <div class="meridian-tabs" id="example-tabs">
    <div class="meridian-tab-list" role="tablist" aria-label="Example tabs"
         data-meridian-keys="tabs" data-activation="automatic">
      ${tabs
        .map(
          ({ value, label, disabled }) => `
        <button type="button" class="button meridian-tab" role="tab"
                id="example-tabs-tab-${value}" aria-controls="example-tabs-panel-${value}"
                aria-selected="${value === "first"}" tabindex="${value === "first" ? 0 : -1}"
                data-meridian-item="true" data-tab="${value}" ${disabled ? "disabled" : ""}>${label}</button>`,
        )
        .join("")}
    </div>
    <div class="meridian-tab-panels">
      ${tabs
        .map(
          ({ value, label }) => `
        <div class="meridian-tab-panel" role="tabpanel" tabindex="0"
             id="example-tabs-panel-${value}" aria-labelledby="example-tabs-tab-${value}"
             ${value === "first" ? "" : "hidden"}>${label} panel</div>`,
        )
        .join("")}
    </div>
  </div>
  <button type="button" class="button" data-action="open" data-meridian-opener="example-dialog">Open dialog</button>
  <dialog class="meridian-dialog" id="example-dialog" data-meridian-overlay="dialog"
          data-open="false" data-modal="true" aria-labelledby="example-dialog-title">
    <header class="meridian-dialog-header"><h2 id="example-dialog-title">Example dialog</h2>
      <button type="button" class="icon-button" aria-label="Close Example dialog" data-action="close">×</button>
    </header>
    <div class="meridian-dialog-content"><button type="button" class="button primary-button" data-action="close">Confirm</button></div>
  </dialog>
</section>`;
