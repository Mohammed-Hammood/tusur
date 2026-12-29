/**
 * The real-time websocket of the unread count (`ws(s)://<host>/api/notifications/ws`, backend/notifications/consumers.py).
 * The token never goes in the URL: it is the first message sent on the open socket.
 */

export type SocketHandlers = {
  /** A change arrived (also once right after logging in). */
  onUnread: (unread: number) => void;
  /** The socket is logged in (true) or lost (false). */
  onConnection: (connected: boolean) => void;
  /** The token was refused (close code 4401): the socket stops for good. */
  onUnauthorized?: () => void;
};

/** The parts of the browser's WebSocket used here (the tests pass a fake one). */
type SocketLike = Pick<WebSocket, "onopen" | "onmessage" | "onclose" | "onerror" | "send" | "close">;
export type SocketFactory = (url: string) => SocketLike;

export const UNAUTHORIZED = 4401;
const RETRY_MIN_MS = 1_000;
const RETRY_MAX_MS = 30_000;
/** Keeps proxies from closing an idle socket. */
export const PING_MS = 25_000;

/** Opens the socket and reconnects (1 s, 2 s, 4 s ... up to 30 s) until the returned function is called. */
export function openNotificationsSocket(
  url: string,
  token: string,
  handlers: SocketHandlers,
  create: SocketFactory = (u) => new WebSocket(u),
): () => void {
  let stopped = false;
  let delay = RETRY_MIN_MS;
  let socket: SocketLike | undefined;
  let retryTimer: ReturnType<typeof setTimeout> | undefined;
  let pingTimer: ReturnType<typeof setInterval> | undefined;

  const connect = (): void => {
    let loggedIn = false;
    const current = create(url);
    socket = current;
    current.onopen = () => current.send(JSON.stringify({ type: "auth", token }));
    current.onmessage = (event) => {
      let message: { type?: unknown; unread?: unknown };
      try {
        message = JSON.parse(String(event.data));
      } catch {
        return; // a broken message is skipped; the next one carries the whole state again
      }
      if (message.type !== "unread" || typeof message.unread !== "number") return;
      if (!loggedIn) {
        // the first count is the answer to the login
        loggedIn = true;
        delay = RETRY_MIN_MS;
        pingTimer = setInterval(() => current.send(JSON.stringify({ type: "ping" })), PING_MS);
        handlers.onConnection(true);
      }
      handlers.onUnread(message.unread);
    };
    current.onerror = () => {}; // always followed by onclose
    current.onclose = (event) => {
      clearInterval(pingTimer);
      if (stopped || socket !== current) return;
      if (loggedIn) handlers.onConnection(false);
      if (event.code === UNAUTHORIZED) {
        handlers.onUnauthorized?.();
        return;
      }
      retryTimer = setTimeout(connect, delay);
      delay = Math.min(delay * 2, RETRY_MAX_MS);
    };
  };

  connect();
  return () => {
    stopped = true;
    clearTimeout(retryTimer);
    clearInterval(pingTimer);
    socket?.close();
  };
}
