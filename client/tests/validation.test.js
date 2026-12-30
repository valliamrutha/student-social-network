import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidEmail,
  parseCommaTags,
  validatePasswordStrength,
} from "../src/validation.js";

describe("CircleUp Frontend Validation Helpers", () => {
  it("validates student email formats properly", () => {
    assert.equal(isValidEmail("amrutha@student.edu"), true);
    assert.equal(isValidEmail("missing-domain@"), false);
    assert.equal(isValidEmail("no-tld@localhost"), false);
    assert.equal(isValidEmail("spaces in@email.com"), false);
  });

  it("enforces strong password rules", () => {
    assert.notEqual(validatePasswordStrength("abc123"), "");
    assert.notEqual(validatePasswordStrength("alllowercase1"), "");
    assert.notEqual(validatePasswordStrength("ALLUPPERCASE1"), "");
    assert.notEqual(validatePasswordStrength("NoNumbersHere"), "");
    assert.equal(validatePasswordStrength("CircleUp1"), "");
  });

  it("parses comma-separated skills and interests cleanly", () => {
    assert.deepEqual(parseCommaTags(" React, Node.js , , MongoDB "), [
      "React",
      "Node.js",
      "MongoDB",
    ]);
    assert.deepEqual(parseCommaTags(""), []);
  });
});
