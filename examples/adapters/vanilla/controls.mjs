export const controls = `
<section class="panel aoife-card">
  <h1>Aoife: vanilla JavaScript</h1>
  <button type="button" class="button" data-action="theme">Toggle theme</button>
  <button type="button" class="button primary-button" data-action="increment">Increment</button>
  <output aria-label="Count">0</output>
  <form aria-label="Example form">
  <label>Name <input class="input" name="name" required></label>
  <label>Choice <select name="choice"><option value="one">One</option><option value="two">Two</option></select></label>
  <label>Notes <textarea class="input aoife-textarea" name="notes"></textarea></label>
  </form>
  <span class="badge badge-accent">Shared styles</span>
  <div class="aoife-message aoife-message-info" role="status">Framework-neutral foundation</div>
  <label><input type="checkbox" checked data-action="widgets">Show widgets</label>
</section>`;
