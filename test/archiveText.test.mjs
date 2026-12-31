import assert from "node:assert/strict";
import test from "node:test";
import { isArchivedText, toggleArchived } from "../src/utils/archiveText.ts";

test("archive edits toggle the first button tag consistently", () => {
  const cases = [
    ["{{[[TODO]]}} task", "{{[[ARCHIVED]]}} task"],
    ["{{[[TODO]]}} a {{[[ARCHIVED]]}}", "{{[[ARCHIVED]]}} a {{[[ARCHIVED]]}}"],
    ["{{[[DONE]]}} task", "{{[[ARCHIVED]]}} task"],
    ["{{[[ARCHIVED]]}} task", "task"],
    ["{{[[ARCHIVED]]}}", ""],
    ["task {{[[ARCHIVED]]}}", "task "],
    ["before {{[[ARCHIVED]]}} task", "before task"],
    ["plain task", "{{[[ARCHIVED]]}} plain task"],
    ["", "{{[[ARCHIVED]]}} "],
    [
      "{{[[OTHER]]}} {{[[TODO]]}} task",
      "{{[[ARCHIVED]]}} {{[[OTHER]]}} {{[[TODO]]}} task",
    ],
  ];
  for (const [input, expected] of cases) {
    assert.equal(toggleArchived(input), expected);
  }
  assert.equal(isArchivedText("{{[[TODO]]}} a {{[[ARCHIVED]]}}"), false);
  assert.equal(isArchivedText("before {{[[ARCHIVED]]}} task"), true);
  assert.equal(isArchivedText("{{[[OTHER]]}} {{[[ARCHIVED]]}}"), false);
});

test("a partial clear retries only failed blocks and uses their latest text", async () => {
  const { createBulkArchive } = await import("../src/utils/archiveText.ts");
  const values = new Map(
    ["a", "b", "c"].map((uid) => [uid, "{{[[ARCHIVED]]}} old"]),
  );
  const writes = [];
  let reject = true;
  const bulk = createBulkArchive(
    (uid) => values.get(uid),
    async (uid, value) => {
      writes.push(uid);
      if (uid === "b" && reject) throw Error("busy");
      values.set(uid, value);
    },
  );
  assert.equal(await bulk(["a", "b", "c"]), 1);
  reject = false;
  values.set("b", "{{[[ARCHIVED]]}} edited");
  assert.equal(await bulk(["c", "a", "b"]), 0);
  assert.deepEqual(writes, ["a", "b", "c", "b"]);
  assert.deepEqual([...values.values()], ["old", "edited", "old"]);
});
