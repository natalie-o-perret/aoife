import assert from "node:assert/strict";

export function catalogueShard(entries, value = "") {
  const match = /^([1-9]\d*)\/([1-9]\d*)$/.exec(value || "1/1");
  assert.ok(match, "Catalogue shard must be index/count, such as 1/2");
  const index = Number(match[1]);
  const count = Number(match[2]);
  assert.ok(
    Number.isSafeInteger(index) &&
      Number.isSafeInteger(count) &&
      index <= count &&
      count <= entries.length,
    "Catalogue shard must name a non-empty part of the full run",
  );
  return {
    primary: index === 1,
    suffix: count === 1 ? "" : `-${index}of${count}`,
    entries: entries.filter((_, offset) => offset % count === index - 1),
  };
}
