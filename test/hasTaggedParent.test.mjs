import assert from "node:assert/strict";
import test from "node:test";
import hasTaggedParent from "../src/utils/hasTaggedParent.ts";

const parent = (...titles) => ({
  ":block/refs": titles.map((title) => ({ ":node/title": title })),
});
const blocks = {
  direct: { ":block/parents": [{}, parent("skip")] },
  deep: { ":block/parents": [{}, parent("Work", "no trigger"), {}, {}] },
  longerName: { ":block/parents": [{}, parent("skipper")] },
  blockRef: { ":block/parents": [{ ":block/refs": [{}] }] },
  untagged: { ":block/parents": [{}] },
};

test("a parent at any depth counts, by its exact tag", () => {
  globalThis.window = {
    roamAlphaAPI: { pull: (_, [, uid]) => blocks[uid] || null },
  };
  const tagged = (uid) => hasTaggedParent(uid, ["skip", "no trigger"]);
  assert.equal(tagged("direct"), true);
  assert.equal(tagged("deep"), true);
  assert.equal(tagged("longerName"), false);
  assert.equal(tagged("blockRef"), false);
  assert.equal(tagged("untagged"), false);
  assert.equal(tagged("deleted"), false);
});
