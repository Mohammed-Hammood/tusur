// Unit tests of the password strength breach-check helpers (no browser, no network).
// Run: npm run test:password   (Node >= 22.18 runs the TypeScript files directly)
import { test } from "node:test"
import assert from "node:assert/strict"
import { parsePwnedCount, sha1Hex } from "../src/components/password-strength/lib/hash.ts"

test("SHA-1 is upper-case hex, as the Pwned Passwords API writes it", async () => {
    assert.equal(await sha1Hex("password"), "5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8")
})

test("the count of a hash suffix is read from a range response", () => {
    const body = "1E4C9B93F3F0682250B6CF8331B7EE68FD8:3861493\r\n0018A45C4D1DEF81644B54AB7F969B88D65:0\r\n"
    assert.equal(parsePwnedCount(body, "1E4C9B93F3F0682250B6CF8331B7EE68FD8"), 3861493)
    assert.equal(parsePwnedCount(body, "0018A45C4D1DEF81644B54AB7F969B88D65"), 0)
    assert.equal(parsePwnedCount(body, "FFFF"), 0)
})
