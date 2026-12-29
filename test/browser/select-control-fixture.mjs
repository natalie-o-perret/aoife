export function selectControlFixture(theme) {
  const options = Array.from(
    { length: 40 },
    (_, i) => `<option>${i}</option>`,
  ).join("");
  return `<html class="aoife-page"><link rel="stylesheet" href="/priv/aoife.css">
  <main class="aoife" data-theme="${theme}" style="min-height:1600px">
  <fieldset><select aria-label="Scoped">${options}<option disabled>Locked</option></select></fieldset>
  <select aria-label="Untouched">${options}</select>
  <input data-aoife-autocomplete="suggestions" list="suggestions">
  <datalist id="suggestions"><option>Ada</option></datalist></main>
  <script type="module">
  import { mountSelect } from '/packages/core/src/select.mjs';
  window.control = mountSelect(document.querySelector('select'));
  window.ready = true;</script></html>`;
}
