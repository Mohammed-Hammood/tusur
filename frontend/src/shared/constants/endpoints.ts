import { ArticlesFiltersTypes, TrackersFiltersTypes, ImagesFiltersTypes } from "@/shared/types";

// ---------------------------------------------------------------------------
// Base URLs
// ---------------------------------------------------------------------------
/**
 * The API (backend/: Django REST Framework): every app uses it. Set NEXT_PUBLIC_BACKEND_API_URL to its address
 * ("https://api.example.com/api"); in development it defaults to the local server of backend/run-dev.sh.
 */
// NEXT_PUBLIC_: Next.js copies only these variables into the browser code (at build time, so changing the value
// needs a rebuild/redeploy). Without the prefix the browser would get `undefined` and fall back to localhost.
const apiURL = (process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "http://127.0.0.1:8000/api").replace(/\/+$/, "");

// ---------------------------------------------------------------------------
// Query-string helpers
// ---------------------------------------------------------------------------
type ParamValueT = string | number | boolean | undefined | null;

/** Build a query string, skipping undefined/null/empty values. */
function qs(params: object): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params) as [string, ParamValueT][]) {
    if (value !== undefined && value !== null) {
      searchParams.set(key, String(value));
    }
  }
  const str = searchParams.toString();
  return str ? `?${str}` : "";
}

/** Shorthand for building a path with a query string. */
const url = (path: string, params?: object): string => `${path}${qs(params ?? {})}`;

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------
/** The filters of the articles list for the new API: "all" (any category / language) is the API's default too. */
const articlesQuery = (filters: ArticlesFiltersTypes) => ({ ...filters, category: filters.category || "all", language: filters.language || "all" });

export const Endpoints = {
  apiURL,

  // --- Accounts and profiles ---
  accountsLogin: `${apiURL}/accounts/login`,
  accountsRegister: `${apiURL}/accounts/register`,
  accountsLogout: `${apiURL}/accounts/logout`,
  accountsDelete: `${apiURL}/accounts/delete-account`,
  accountsEmail: `${apiURL}/accounts/email`,
  accountsPassword: `${apiURL}/accounts/password`,
  /** POST: emails a new verification code to the logged in user (409 when already verified). */
  emailSendCode: `${apiURL}/accounts/email/send-code`,
  /** POST `{ code }`: marks the email as verified (204), or 400 when the code is wrong or expired. */
  emailVerify: `${apiURL}/accounts/email/verify`,
  /** POST `{ email }`: emails a 6 digit code. Always 204, whether the account exists or not. */
  accountsPasswordResetRequest: `${apiURL}/accounts/password-reset/request`,
  /** POST `{ email, code, new_password }`: 204, or 400 when the code is wrong or expired. Logs out every device. */
  accountsPasswordResetConfirm: `${apiURL}/accounts/password-reset/confirm`,
  myProfile: `${apiURL}/profiles/me`,
  /** PUT `{ handle }` changes the address of the profile page. */
  myHandle: `${apiURL}/profiles/me/handle`,
  /** The users page: every logged in user may list them. `order` is "newest" or "oldest". */
  profiles: (filters: { query: string; order: "newest" | "oldest"; page: number; limit: number }): string =>
    url(`${apiURL}/profiles`, filters),
  profileByHandle: (handle: string): string => `${apiURL}/profiles/${encodeURIComponent(handle)}`,

  // --- Articles and images ---
  /** POST adds an article (admins). */
  articlesCreate: `${apiURL}/articles`,
  articles: (filters: ArticlesFiltersTypes): string => url(`${apiURL}/articles`, articlesQuery(filters)),
  article: (articleId: number | string | undefined): string => `${apiURL}/articles/${articleId}`,
  /** GET: my rating; PUT `{ rating, comment }` rates; DELETE removes my rating. */
  articleRating: (articleId: number): string => `${apiURL}/articles/${articleId}/rating`,
  /** GET who rated the article (its author and the admins only), with the average. */
  articleRaters: (articleId: number, filters: { page?: number; limit?: number } = {}): string =>
    url(`${apiURL}/articles/${articleId}/ratings`, filters),
  /** GET the comments of an article (each with its replies), POST `{ body, parent_id? }` comments / replies. */
  articleComments: (articleId: number, filters: { order?: "newest" | "oldest"; page?: number; limit?: number } = {}): string =>
    url(`${apiURL}/articles/${articleId}/comments`, filters),
  /** PATCH `{ body }` changes, DELETE deletes a comment (with its replies). */
  articleComment: (commentId: number): string => `${apiURL}/articles/comments/${commentId}`,
  /** PUT likes, DELETE removes the like. */
  articleCommentLike: (commentId: number): string => `${apiURL}/articles/comments/${commentId}/like`,
  /** The Images app (new API); admins also get the images that are not in the gallery. */
  images: (filters: Partial<ImagesFiltersTypes> = {}): string =>
    url(`${apiURL}/images`, filters),
  /** POST adds an image by its link (any logged in user). */
  imagesCreate: `${apiURL}/images`,
  /** POST (multipart) uploads an image file; `in_gallery: true` publishes it in the gallery. */
  imagesUpload: `${apiURL}/images/upload`,
  /** PATCH changes, DELETE removes an image. */
  image: (imageId: number): string => `${apiURL}/images/${imageId}`,

  // --- Trackers / tasks ---
  /** The trackers of the logged in user (new API). */
  trackersList: ({ query, status, type, order, page, limit }: TrackersFiltersTypes): string =>
    url(`${apiURL}/trackers`, {
      query,
      status: status === "All" ? "all" : status.toLowerCase(),
      type,
      order: order === "id" ? "oldest" : order === "-update" ? "updated" : "newest",
      page,
      limit,
    }),
  trackersCreate: `${apiURL}/trackers`,
  /** How many trackers count in the progress, and how many of them are completed. */
  trackersProgress: `${apiURL}/trackers/progress`,
  /** GET / PATCH / DELETE one tracker. */
  trackerDetail: (trackerId: number | string): string => `${apiURL}/trackers/${trackerId}`,
  /**
   * The tasks of a tracker (active or archived), up to 100: the tracker page pages and sorts them itself.
   * Also the key of the tracker page (and `saveTask` adds a task with a POST to it).
   */
  tracker: ({ tracker_id, archivedTasks }: { tracker_id: string | number | undefined; archivedTasks: boolean }): string =>
    url(`${apiURL}/trackers/${tracker_id}/tasks`, { archived: archivedTasks, limit: 100 }),
  /** GET lists the secret links of the tracker, POST creates a new one. */
  trackerShareLinks: (trackerId: number | string): string => `${apiURL}/trackers/${trackerId}/share-links`,
  /** PATCH renames a link / changes its expiry, DELETE deletes it (it stops working). */
  trackerShareLink: (trackerId: number | string, linkId: number): string =>
    `${apiURL}/trackers/${trackerId}/share-links/${linkId}`,
  /** A tracker shared with its secret link (public, read only; 410 when the link has expired). */
  trackerByToken: ({ token }: { token: string | number | undefined }): string =>
    `${apiURL}/trackers/shared/${encodeURIComponent(String(token))}`,
  /** POST counts one opening of the shared page. */
  trackerSharedViewed: (token: string): string => `${apiURL}/trackers/shared/${encodeURIComponent(token)}/viewed`,
  /** The time spent between two dates (YYYY-MM-DD), of every tracker or of one. */
  trackerAnalytics: ({ start, end, trackerId }: { start: string; end: string; trackerId?: number }): string =>
    url(`${apiURL}/trackers/analytics`, { start, end, tracker_id: trackerId || undefined }),
  tasks_getTitles: ({ tracker_id }: { tracker_id: number }): string => `${apiURL}/trackers/${tracker_id}/task-titles`,
  /** PATCH / DELETE one task. */
  task: (taskId: number): string => `${apiURL}/trackers/tasks/${taskId}`,
  taskAction: (taskId: number, action: "start" | "stop" | "select"): string => `${apiURL}/trackers/tasks/${taskId}/${action}`,

  // --- Notifications (pushed in real time, see components/notifications/hooks) ---
  /** Newest first; `before` (a notification id) gives the older ones. DELETE removes the read ones. */
  notifications: (filters: { before?: number; limit?: number } = {}): string =>
    url(`${apiURL}/notifications`, { limit: 20, ...filters }),
  /** PATCH `{ is_read }` marks it as read / unread, DELETE deletes it. */
  notification: (notificationId: number): string => `${apiURL}/notifications/${notificationId}`,
  notificationsReadAll: `${apiURL}/notifications/read-all`,
  /** Websocket: `{ type: "unread", unread }` after every change of the notifications (see notifications/lib). */
  notificationsSocket: `${apiURL.replace(/^http/, "ws")}/notifications/ws`,
} as const;
