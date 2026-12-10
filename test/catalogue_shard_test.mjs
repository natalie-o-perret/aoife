import assert from "node:assert/strict";
import test from "node:test";
import { catalogueShard } from "./site/shard.mjs";

const entries = Array.from({ length: 106 }, (_, id) => ({ id }));

test("an unsharded local run keeps every route and the shared checks", () => {
  assert.deepEqual(catalogueShard(entries), {
    primary: true,
    suffix: "",
    entries,
  });
});

test("catalogue shards cover every route exactly once at both CI widths", () => {
  for (const width of [1440, 320]) {
    const shards = ["1/2", "2/2"].map((value) =>
      catalogueShard(entries, value),
    );
    assert.deepEqual(
      shards.map((shard) => shard.entries.length),
      [53, 53],
    );
    assert.deepEqual(
      shards.flatMap((shard) => shard.entries).sort((a, b) => a.id - b.id),
      entries,
    );
    assert.equal(
      shards.filter((shard) => shard.primary).length,
      1,
      `${width}: shared checks have one owner`,
    );
    assert.deepEqual(
      shards.map((shard) => shard.suffix),
      ["-1of2", "-2of2"],
    );
  }
});

test("malformed or empty catalogue shards fail instead of skipping coverage", () => {
  for (const value of [
    "0/2",
    "3/2",
    "1/0",
    "1/107",
    "1",
    "1.5/2",
    "1/2/3",
    "1/9007199254740992",
  ])
    assert.throws(() => catalogueShard(entries, value), /Catalogue shard/);
});
