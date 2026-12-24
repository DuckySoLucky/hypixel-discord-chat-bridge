import assert from "node:assert/strict";
import createMessageFilter from "../src/private/MessageFilter.js";
import test from "node:test";

test("preserves underscores in messages bridged to Minecraft", () => {
  const filter = createMessageFilter();

  assert.equal(filter.clean("mwtty_"), "mwtty_");
  assert.equal(filter.clean("hello_world"), "hello_world");
  assert.equal(filter.clean("!nw mwtty_"), "!nw mwtty_");
});

test("still masks profanity while preserving underscores", () => {
  const filter = createMessageFilter();

  assert.equal(filter.clean("shit"), "****");
  assert.equal(filter.clean("shit_word"), "****_word");
  assert.equal(filter.clean("hello_world shit"), "hello_world ****");
});

test("applies custom words without leaking filter state between calls", () => {
  const filter = createMessageFilter(["custombadword"]);

  assert.equal(filter.clean("!nw mwtty_"), "!nw mwtty_");
  assert.equal(filter.clean("custombadword_"), `${"*".repeat("custombadword".length)}_`);
  assert.equal(filter.clean("hello_world_"), "hello_world_");
});
