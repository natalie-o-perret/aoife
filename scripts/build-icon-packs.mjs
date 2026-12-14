import assert from "node:assert/strict";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

// Exhaustive icon packs, generated from pinned Iconify JSON packages.
// Each icon is its own file, so pages only download the icons they show.
const packs = {
  tabler: { source: "@iconify-json/tabler", colour: false },
  emoji: { source: "@iconify-json/fluent-emoji-flat", colour: true },
  devicon: { source: "@iconify-json/devicon", colour: true },
};
const check = process.argv.includes("--check");
assert.ok(
  process.argv.slice(2).every((arg) => arg === "--check"),
  "Unknown icon pack argument",
);
const root = "priv/icon-packs";
const safe = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let notices = "# Icon pack notices\n";
const stale = [];
for (const [pack, { source, colour }] of Object.entries(packs)) {
  const data = JSON.parse(
    await readFile(`node_modules/${source}/icons.json`, "utf8"),
  );
  const info = JSON.parse(
    await readFile(`node_modules/${source}/info.json`, "utf8"),
  );
  assert.equal(info.license.spdx, "MIT", `${pack} licence changed`);
  notices += `\n## ${info.name} (\`${pack}\`)\n\n${info.author.name}, ${info.license.spdx} licence: ${info.license.url}\nFrom ${source}@${JSON.parse(await readFile(`node_modules/${source}/package.json`, "utf8")).version}.\n`;
  const files = new Map();
  for (const [name, icon] of Object.entries(data.icons)) {
    assert.match(name, safe, `${pack}: unsafe icon name ${name}`);
    const width = icon.width ?? data.width;
    const height = icon.height ?? data.height;
    files.set(
      name,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${icon.left ?? 0} ${icon.top ?? 0} ${width} ${height}">${icon.body}</svg>\n`,
    );
  }
  // Plain aliases point at their parent's file. Transformed ones are skipped.
  const aliases = Object.entries(data.aliases ?? {}).filter(
    ([name, alias]) =>
      safe.test(name) &&
      files.has(alias.parent) &&
      Object.keys(alias).length === 1,
  );
  const names = [...files.keys()].sort();
  const css = [
    ...names.map((name) => [name, name]),
    ...aliases.map(([name, alias]) => [name, alias.parent]),
  ]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    // Set the image here: a url() passed through a custom property would
    // resolve against the page instead of this stylesheet.
    .map(
      ([name, file]) =>
        `.aoife-pack-${pack}-${name}{${colour ? "background-image" : "mask-image"}:url(${pack}/${file}.svg)}`,
    )
    .join("\n");
  const outputs = new Map([
    [`${root}/${pack}.css`, `${css}\n`],
    // One name per line keeps the index easy to read from any language.
    [
      `${root}/${pack}.txt`,
      `${[...names, ...aliases.map(([name]) => name)].sort().join("\n")}\n`,
    ],
    ...[...files].map(([name, svg]) => [`${root}/${pack}/${name}.svg`, svg]),
  ]);
  if (check) {
    const present = new Set(
      (await readdir(`${root}/${pack}`).catch(() => [])).map(
        (file) => `${root}/${pack}/${file}`,
      ),
    );
    for (const [path, content] of outputs) {
      present.delete(path);
      if ((await readFile(path, "utf8").catch(() => "")) !== content)
        stale.push(path);
    }
    stale.push(...present);
  } else {
    await rm(`${root}/${pack}`, { recursive: true, force: true });
    await mkdir(`${root}/${pack}`, { recursive: true });
    for (const [path, content] of outputs) await writeFile(path, content);
  }
  console.log(
    `${pack}: ${files.size} icons and ${aliases.length} aliases from ${source}`,
  );
}
if (check) {
  if (
    (await readFile(`${root}/NOTICES.md`, "utf8").catch(() => "")) !== notices
  )
    stale.push(`${root}/NOTICES.md`);
  assert.deepEqual(stale.slice(0, 5), [], "Run npm run build:icon-packs");
} else await writeFile(`${root}/NOTICES.md`, notices);
