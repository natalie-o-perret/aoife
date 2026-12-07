//// Small, styled Lustre components. Load `priv/meridian-ui.css` once per page.

/// Attach keyboard/pointer interactions, tooltips and shell/theme behaviour.
/// Call after rendering. IDs must be unique within the document.
/// Mounting again replaces the old listeners. Removing the root also cleans up.
/// The returned function disposes the listeners immediately when needed.
@external(javascript, "./meridian_ui/browser_ffi.mjs", "mount")
pub fn mount(
  id: String,
  on_system_theme: fn(Bool) -> Nil,
  on_desktop: fn() -> Nil,
) -> fn() -> Nil

/// Mount interactions and report both mobile and desktop viewport changes.
/// The viewport callback receives `True` at 800px or below. Disposal matches `mount`.
@external(javascript, "./meridian_ui/browser_ffi.mjs", "mountResponsive")
pub fn mount_responsive(
  id: String,
  on_system_theme: fn(Bool) -> Nil,
  on_mobile: fn(Bool) -> Nil,
) -> fn() -> Nil
