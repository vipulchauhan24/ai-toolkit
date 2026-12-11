import assert from "node:assert/strict";
import test from "node:test";

import { total } from "./total.ts";

test("adds the open invoices", () => {
  assert.equal(total([125000, 89900]), 214900);
});
