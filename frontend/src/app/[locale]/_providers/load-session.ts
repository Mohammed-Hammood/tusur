import { fetchCurrentUser } from "@/components/shared/current-user/current-user-api";
import { ApiError } from "@/shared/api/request";
import { Endpoints } from "@/shared/constants";
import type { InitialAuthT } from "@/shared/store";

/** The server may reach the API at another (internal) address than the browser. */
const SERVER_API_URL = (process.env.API_URL ?? Endpoints.apiURL).replace(/\/+$/, "");
/** A slow API must not hold the page: after this the browser checks the token itself. */
const TIMEOUT_MS = 3000;

export type SessionT = InitialAuthT & {
  /** The cookie held a token the API refused (expired, logged out, deleted account): the browser deletes it. */
  rejected?: boolean;
};

/**
 * Who is the visitor, from the token of the `Authorization` cookie (server only, once per page load:
 * the layout is not rendered again on client navigations). Always fresh: the profile comes from the API.
 */
export async function loadSession(token: string | undefined): Promise<SessionT> {
  if (!token) return { token: null };
  try {
    const { profile, emailVerified } = await fetchCurrentUser(token, {
      apiURL: SERVER_API_URL,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return { token, profile, emailVerified };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { token: null, rejected: true };
    // API down, timeout, 5xx: the token may still be good, so it is kept and checked again in the browser.
    console.error("loadSession: the API did not answer", error);
    return { token, checking: true };
  }
}
