# Migrate to Aoife

Aoife replaces the pre-release Meridian names throughout the library.
The repository is now [natalie-o-perret/aoife](https://github.com/natalie-o-perret/aoife).
Existing GitHub repository URLs redirect, but new dependencies should use this URL.

| Before                                                    | After                  |
| --------------------------------------------------------- | ---------------------- |
| Gleam package `meridian_ui`                               | `aoife`                |
| Gleam modules `meridian_ui/*`                             | `aoife/*`              |
| npm packages `@meridian-ui/*`                             | `@aoife/*`             |
| Reagent namespace `meridian-ui.reagent`                   | `aoife.reagent`        |
| Stylesheet `meridian-ui.css`                              | `aoife.css`            |
| Root class `.meridian-ui`                                 | `.aoife`               |
| Angular `meridianRoot`, `meridian-*` elements             | `aoifeRoot`, `aoife-*` |
| Attributes `data-meridian-*`                              | `data-aoife-*`         |
| Events and custom properties `meridian-*`, `--meridian-*` | `aoife-*`, `--aoife-*` |

Move the Git source pin and local npm tarballs together, then update imports,
namespaces, root classes and application CSS selectors. Import the shared styles
from `@aoife/core/styles.css`, and keep copied fonts beside `aoife.css`.

Applications pinned to an older commit can keep using its original names.
There are no compatibility aliases in the renamed pre-release packages.
The catalogue uses a new preference key, so its saved appearance settings reset.

Registry publication is still pending. Follow [installation](installation.md)
for the tested local tarballs and supported framework versions.
