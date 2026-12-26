import assert from "node:assert/strict";
import parseStatusUpdates from "../src/scripts/scripts/hypixelAlerts/hypixelStatusParser.js";
import test from "node:test";

test("parseStatusUpdates extracts update messages from Statuspage RSS HTML without timestamps or trailing quotes", () => {
  const html = [
    "<p> <small>Aug <var data-var='date'>20</var>, <var data-var='time'>03:12</var> EDT</small><br>",
    "<strong>Completed</strong> - The scheduled maintenance has been completed. </p>",
    "<p> <small>Aug <var data-var='date'>14</var>, <var data-var='time'>13:22</var> EDT</small><br>",
    "<strong>Scheduled</strong> - We will be undergoing scheduled maintenance during this time. </p>"
  ].join(" ");

  assert.deepEqual(parseStatusUpdates(html), [
    "Completed - The scheduled maintenance has been completed.",
    "Scheduled - We will be undergoing scheduled maintenance during this time."
  ]);
});

test("parseStatusUpdates does not emit post timestamps when an update contains multiple lines or a banner paragraph", () => {
  const html = [
    "<p>Maintenance window: Aug 19, 19:00 - Aug 20, 03:00 EDT</p>",
    "<p> <small>Aug <var data-var='date'>14</var>, <var data-var='time'>13:22</var> EDT</small><br>",
    "<strong>Scheduled</strong> - Forums maintenance.<br>Expect brief downtime. </p>"
  ].join("\n");

  assert.deepEqual(parseStatusUpdates(html), ["Maintenance window: Aug 19, 19:00 - Aug 20, 03:00 EDT", "Scheduled - Forums maintenance. Expect brief downtime."]);
});

test("parseStatusUpdates falls back to contentSnippet while filtering out timestamp-only lines", () => {
  const snippet = [
    "Scheduled for Aug 19, 19:00 - Aug 20, 03:00 EDT",
    "  Aug 14, 13:22 EDT",
    " Scheduled - We will be undergoing scheduled maintenance during this time."
  ].join("\n");

  assert.deepEqual(parseStatusUpdates(undefined, snippet), [
    "Scheduled for Aug 19, 19:00 - Aug 20, 03:00 EDT",
    "Scheduled - We will be undergoing scheduled maintenance during this time."
  ]);
});
