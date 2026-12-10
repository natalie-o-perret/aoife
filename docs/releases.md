# Package preparation and releases

The APIs are experimental. npm and Hex packages are not published yet.
Do not treat example registry commands as an existing release.

`npm run check:versions` aligns the Gleam package, four npm packages, Core
dependencies and the lockfile. Consumers must use matching source and npm assets.

`make check` tests actual packed consumers outside the workspaces. The resulting
tarballs remain in `test-results/packages/`. Quality uploads those tested packages
as the `npm-packages` artifact. See [installation](installation.md#local-packages).

The manual `Prepare npm release` workflow defaults to verification and tarballs
only. Before enabling publication:

- Confirm ownership of the `@aoife` scope
- Choose the root licence and add its identifier to each package
- Configure the `npm` environment's required reviewers
- Configure trusted publishing or an `NPM_TOKEN`
- Obtain explicit publication approval

Publication refuses missing licence metadata. It publishes the tested tarballs,
not a separate unchecked rebuild. Use matching source and npm assets.
See [migration](migration.md) for the pre-release package and module rename.
