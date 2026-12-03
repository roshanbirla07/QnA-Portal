import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeIntents, normalizeTopicList, onboardingStatus, suggestTopicSlugs } from "../utils/onboarding.js";

test("intents accept only learn, help and jobs", () => {
  assert.deepEqual(normalizeIntents(["Learn", "jobs", "learn"]), ["learn", "jobs"]);
  assert.equal(normalizeIntents(undefined), undefined);
  assert.throws(() => normalizeIntents(["hire"]), /Unknown intent/);
  assert.throws(() => normalizeIntents("learn"), /must be a list/);
});

test("topics are slugged, de-duplicated and capped", () => {
  assert.deepEqual(normalizeTopicList(["System Design", "system-design", "Node.js"]), ["system-design", "node-js"]);
  assert.throws(() => normalizeTopicList(Array.from({ length: 21 }, (_, i) => `t${i}`)), /at most 20/);
});

test("GitHub languages suggest only topics that already exist", () => {
  const existing = ["javascript", "typescript", "cpp", "python", "system-design"];
  assert.deepEqual(
    suggestTopicSlugs(["TypeScript", "C++", "Rust", "Jupyter Notebook", "TypeScript"], existing),
    ["typescript", "cpp", "python"],
  );
  assert.deepEqual(suggestTopicSlugs(["Go"], existing), []);
});

test("status reflects completion or skip", () => {
  assert.equal(onboardingStatus({}), "pending");
  assert.equal(onboardingStatus({ skippedAt: new Date() }), "skipped");
  assert.equal(onboardingStatus({ completedAt: new Date(), skippedAt: new Date() }), "completed");
});
