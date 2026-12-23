// Unit tests of the QR Studio payload helpers: the text written into a code and read back from one (no browser).
// Run: npm run test:qr   (Node >= 22.18 runs the TypeScript files directly)
import { test } from "node:test"
import assert from "node:assert/strict"
import { buildPayload, fieldsFromParsed, normalizeUrl, parsePayload } from "../src/components/qr-studio/lib/payload.ts"

const EMPTY = { text: "", url: "", ssid: "", password: "", security: "WPA", hidden: false, email: "", subject: "", body: "", phone: "", message: "" }

test("a link without a scheme gets https://", () => {
    assert.equal(normalizeUrl("example.com"), "https://example.com")
    assert.equal(normalizeUrl(" http://a.b "), "http://a.b")
    assert.equal(normalizeUrl(""), "")
})

test("Wi-Fi: special characters are escaped and read back", () => {
    const fields = { ...EMPTY, ssid: 'My;Net', password: 'p:a,s"s\\', security: "WPA", hidden: true }
    const payload = buildPayload("wifi", fields)
    assert.equal(payload, String.raw`WIFI:T:WPA;S:My\;Net;P:p\:a\,s\"s\\;H:true;;`)
    assert.deepEqual(parsePayload(payload), { kind: "wifi", ssid: "My;Net", password: 'p:a,s"s\\', security: "WPA", hidden: true })
})

test("Wi-Fi: an open network has no password", () => {
    assert.equal(buildPayload("wifi", { ...EMPTY, ssid: "Cafe", security: "nopass" }), "WIFI:T:nopass;S:Cafe;;")
    assert.equal(parsePayload("WIFI:S:Cafe;;").security, "nopass")
    assert.equal(buildPayload("wifi", EMPTY), "")
})

test("email, phone and SMS round-trip", () => {
    const mail = buildPayload("email", { ...EMPTY, email: "a@b.co", subject: "Hi there", body: "1+1" })
    assert.equal(mail, "mailto:a@b.co?subject=Hi%20there&body=1%2B1")
    assert.deepEqual(parsePayload(mail), { kind: "email", email: "a@b.co", subject: "Hi there", body: "1+1" })

    assert.equal(buildPayload("phone", { ...EMPTY, phone: "+1 (555) 123-4567" }), "tel:+15551234567")
    assert.deepEqual(parsePayload("tel:+15551234567"), { kind: "phone", phone: "+15551234567" })

    const sms = buildPayload("sms", { ...EMPTY, phone: "+15551234567", message: "See you: 5pm" })
    assert.equal(sms, "SMSTO:+15551234567:See you: 5pm")
    assert.deepEqual(parsePayload(sms), { kind: "sms", phone: "+15551234567", message: "See you: 5pm" })
})

test("other formats scanners meet", () => {
    assert.deepEqual(parsePayload("MATMSG:TO:a@b.co;SUB:Hello;BODY:Text;;"), { kind: "email", email: "a@b.co", subject: "Hello", body: "Text" })
    assert.deepEqual(parsePayload("sms:+123?body=Hi%20there"), { kind: "sms", phone: "+123", message: "Hi there" })
    assert.deepEqual(parsePayload("www.example.com"), { kind: "url", url: "https://www.example.com" })
    assert.deepEqual(parsePayload("https://example.com/a?b=1"), { kind: "url", url: "https://example.com/a?b=1" })
    assert.deepEqual(parsePayload("javascript:alert(1)"), { kind: "text", text: "javascript:alert(1)" })
    assert.deepEqual(parsePayload("hello world"), { kind: "text", text: "hello world" })
})

test("a scanned code opens in Create with the same fields", () => {
    const { kind, fields } = fieldsFromParsed(parsePayload("WIFI:T:WEP;S:Home;P:secret;;"))
    assert.equal(kind, "wifi")
    assert.equal(buildPayload(kind, { ...EMPTY, ...fields }), "WIFI:T:WEP;S:Home;P:secret;;")
})
