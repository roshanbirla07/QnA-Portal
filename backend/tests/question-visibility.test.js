import { test } from "node:test";
import assert from "node:assert/strict";
import { canViewQuestion } from "../utils/question-visibility.js";

const author = { _id: "author-1" };

test("published questions are public", () => {
  assert.equal(canViewQuestion({ status: "published", author }, undefined), true);
});

test("drafts and hidden questions are not public", () => {
  assert.equal(canViewQuestion({ status: "draft", author }, undefined), false);
  assert.equal(canViewQuestion({ status: "hidden", author }, { id: "someone-else", roleType: "user" }), false);
});

test("authors and admins can still see their unpublished questions", () => {
  assert.equal(canViewQuestion({ status: "draft", author }, { id: "author-1", roleType: "user" }), true);
  assert.equal(canViewQuestion({ status: "hidden", author: "author-1" }, { id: "admin-9", roleType: "admin" }), true);
});

test("deleted questions are never visible", () => {
  assert.equal(canViewQuestion({ status: "deleted", author }, { id: "admin-9", roleType: "admin" }), false);
});
