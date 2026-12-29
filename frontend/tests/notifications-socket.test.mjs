// Unit tests of the notifications websocket client (no browser, no network: a fake socket).
// Run: npm test   (Node >= 22.18 runs the TypeScript files directly)
import { test, mock } from "node:test"
import assert from "node:assert/strict"
import { openNotificationsSocket, PING_MS, UNAUTHORIZED } from "../src/components/notifications/lib/notifications-socket.ts"

/** Records every socket opened; each one can be driven by the test. */
function fakeSockets() {
    const sockets = []
    const create = (url) => {
        const socket = {
            url, sent: [], closed: false,
            onopen: null, onmessage: null, onclose: null, onerror: null,
            send(data) { this.sent.push(JSON.parse(data)) },
            close() { this.closed = true },
            open() { this.onopen() },
            receive(message) { this.onmessage({ data: typeof message === "string" ? message : JSON.stringify(message) }) },
            drop(code = 1006) { this.onerror(); this.onclose({ code }) },
        }
        sockets.push(socket)
        return socket
    }
    return { sockets, create }
}

function recorder() {
    const calls = []
    return {
        calls,
        handlers: {
            onUnread: (n) => calls.push(["unread", n]),
            onConnection: (c) => calls.push(["connection", c]),
            onUnauthorized: () => calls.push(["unauthorized"]),
        },
    }
}

test("logs in with the first message, then reports every count", () => {
    const { sockets, create } = fakeSockets()
    const { calls, handlers } = recorder()
    const close = openNotificationsSocket("ws://x/api/notifications/ws", "tok", handlers, create)
    assert.equal(sockets[0].url, "ws://x/api/notifications/ws")
    sockets[0].open()
    assert.deepEqual(sockets[0].sent, [{ type: "auth", token: "tok" }])
    sockets[0].receive({ type: "unread", unread: 2 })
    sockets[0].receive("not json")
    sockets[0].receive({ type: "pong" })
    sockets[0].receive({ type: "unread", unread: 3 })
    assert.deepEqual(calls, [["connection", true], ["unread", 2], ["unread", 3]])
    close()
    assert.ok(sockets[0].closed)
})

test("pings while logged in and reconnects with a growing delay", () => {
    mock.timers.enable({ apis: ["setTimeout", "setInterval"] })
    try {
        const { sockets, create } = fakeSockets()
        const { calls, handlers } = recorder()
        const close = openNotificationsSocket("ws://x", "tok", handlers, create)
        sockets[0].open()
        sockets[0].receive({ type: "unread", unread: 0 })
        mock.timers.tick(PING_MS)
        assert.deepEqual(sockets[0].sent.at(-1), { type: "ping" })

        sockets[0].drop()
        assert.deepEqual(calls.at(-1), ["connection", false])
        mock.timers.tick(999)
        assert.equal(sockets.length, 1)
        mock.timers.tick(1)
        assert.equal(sockets.length, 2)
        // never logged in: fails again, next try after 2 s
        sockets[1].drop()
        mock.timers.tick(1999)
        assert.equal(sockets.length, 2)
        mock.timers.tick(1)
        assert.equal(sockets.length, 3)
        close()
        // closing stops the retries
        sockets[2].drop()
        mock.timers.tick(60_000)
        assert.equal(sockets.length, 3)
    } finally {
        mock.timers.reset()
    }
})

test("stops for good when the token is refused", () => {
    mock.timers.enable({ apis: ["setTimeout", "setInterval"] })
    try {
        const { sockets, create } = fakeSockets()
        const { calls, handlers } = recorder()
        openNotificationsSocket("ws://x", "bad", handlers, create)
        sockets[0].open()
        sockets[0].drop(UNAUTHORIZED)
        mock.timers.tick(60_000)
        assert.equal(sockets.length, 1)
        assert.deepEqual(calls, [["unauthorized"]])
    } finally {
        mock.timers.reset()
    }
})
