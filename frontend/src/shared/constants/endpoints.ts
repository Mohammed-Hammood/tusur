import { ArticlesFiltersTypes, TrackersFiltersTypes, ImagesFiltersTypes, MoviesFiltersTypes, ProfilePostsFiltersTypes, PostsFiltersTypes, QuotesFiltersTypes, VisitorsFiltersTypes } from "@/shared/types";
import { BooksFiltersTypes } from "@/shared/types";

// ---------------------------------------------------------------------------
// Base URLs
// ---------------------------------------------------------------------------
/**
 * The API (backend/: Django REST Framework + Channels): every app uses it. Set NEXT_PUBLIC_API_URL to its address
 * ("https://api.example.com/api"); in development it defaults to the local server of backend/run-dev.sh.
 */
// NEXT_PUBLIC_: Next.js copies only these variables into the browser code (at build time, so changing the value
// needs a rebuild/redeploy). Without the prefix the browser would get `undefined` and fall back to localhost.
const apiURL = (process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "http://127.0.0.1:8000/api").replace(/\/+$/, "");
/** The websocket of the new API: the same host, ws(s)://host/ws/ (see backend/chat/consumers.py). */
const wsURL = apiURL.replace(/^http/, "ws").replace(/\/api$/, "") + "/ws/";

// YTS-compatible public API (free, no key, CORS enabled).
const movies_endpoint = "https://movies-api.accel.li/api/v2";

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
/** The filters of the posts pages, as the new API names them ("-id" -> "newest"). */
const postsQuery = ({ order, ...rest }: PostsFiltersTypes) => ({ ...rest, order: order === "-id" ? "newest" : "oldest" });
/** The filters of the articles list for the new API: "all" (any category / language) is the API's default too. */
const articlesQuery = (filters: ArticlesFiltersTypes) => ({ ...filters, category: filters.category || "all", language: filters.language || "all" });

export const Endpoints = {
  apiURL,
  wsURL,
  movies_endpoint,

  // --- New API: accounts, own profile, chat ---
  accountsLogin: `${apiURL}/accounts/login`,
  accountsRegister: `${apiURL}/accounts/register`,
  accountsLogout: `${apiURL}/accounts/logout`,
  myProfile: `${apiURL}/profiles/me`,
  profilesSearch: (query: string): string => url(`${apiURL}/profiles`, { query, limit: 10 }),
  /** The users page: every logged in user may list them. `order` is "newest" or "oldest". */
  profiles: (filters: { query: string; order: "newest" | "oldest"; page: number; limit: number; show?: "all" | "friends" }): string =>
    url(`${apiURL}/profiles`, filters),
  profileByHandle: (handle: string): string => `${apiURL}/profiles/${encodeURIComponent(handle)}`,
  chatConversations: `${apiURL}/chat/conversations`,
  chatConversation: (conversationId: number): string => `${apiURL}/chat/conversations/${conversationId}`,
  /** The newest messages, or (`before`: a message id) the ones older than it. */
  chatMessages: (conversationId: number, before?: number): string =>
    url(`${apiURL}/chat/conversations/${conversationId}/messages`, { limit: 50, before }),
  chatRead: (conversationId: number): string => `${apiURL}/chat/conversations/${conversationId}/read`,
  // --- New API: the stopwatch timers of the account ---
  stopwatchTimers: `${apiURL}/stopwatch/timers`,
  stopwatchImport: `${apiURL}/stopwatch/timers/import`,
  // --- New API: the saved words and lesson progress of the languages app (two-way sync) ---
  languagesSync: `${apiURL}/languages/sync`,
  languagesData: `${apiURL}/languages/data`,
  /** A word / sentence read aloud by a Piper voice of the API (WAV). */
  languagesSpeech: (params: { text: string; lang: string }): string => url(`${apiURL}/languages/speech`, params),
  // --- New API: the site's own courses and lessons (next to LingQ's catalogue) ---
  languagesCourses: `${apiURL}/languages/courses`,
  /** POST `{ courses: [{ ...course, lessons: [...] }] }`: adds the courses of a JSON file (admins). */
  languagesCoursesImport: `${apiURL}/languages/courses/import`,
  /** Every public course with its lessons' ids (`{ courses: [{ id, language, updated_at, lessons: [{ id, updated_at }] }] }`): the sitemap. */
  languagesCoursesSitemap: `${apiURL}/languages/courses/sitemap`,
  languagesCourse: (courseId: number): string => `${apiURL}/languages/courses/${courseId}`,
  languagesCourseLessons: (courseId: number): string => `${apiURL}/languages/courses/${courseId}/lessons`,
  languagesLesson: (lessonId: number): string => `${apiURL}/languages/lessons/${lessonId}`,
  languagesLessonTranslations: (lessonId: number): string => `${apiURL}/languages/lessons/${lessonId}/translations`,
  stopwatchTimer: (timerId: number): string => `${apiURL}/stopwatch/timers/${timerId}`,
  stopwatchTimerAction: (timerId: number, action: "start" | "stop" | "reset" | "activate"): string =>
    `${apiURL}/stopwatch/timers/${timerId}/${action}`,
  /** The runs of the last `days` days (history). */
  stopwatchSessions: (timerId: number, days = 30): string => url(`${apiURL}/stopwatch/timers/${timerId}/sessions`, { days }),
  chatMessage: (messageId: number, forEveryone?: boolean): string =>
    url(`${apiURL}/chat/messages/${messageId}`, forEveryone === undefined ? {} : { for_everyone: forEveryone }),

  // --- Auth / account ---
  accountsDelete: `${apiURL}/accounts/delete-account`,
  accountsEmail: `${apiURL}/accounts/email`,
  accountsPassword: `${apiURL}/accounts/password`,
  /** POST `{ email }`: emails a 6 digit code. Always 204, whether the account exists or not. */
  accountsPasswordResetRequest: `${apiURL}/accounts/password-reset/request`,
  /** POST `{ email, code, new_password }`: 204, or 400 when the code is wrong or expired. Logs out every device. */
  accountsPasswordResetConfirm: `${apiURL}/accounts/password-reset/confirm`,
  emailSendCode: `${apiURL}/accounts/email/send-code`,
  emailVerify: `${apiURL}/accounts/email/verify`,
  /** PUT `{ handle }` changes the address of the profile page. */
  myHandle: `${apiURL}/profiles/me/handle`,
  myFriends: (filters: { page?: number; limit?: number } = {}): string => url(`${apiURL}/profiles/me/friends`, { limit: 100, ...filters }),
  // --- Online 3X game (backend/game3x) ---
  /** GET: my matches (`status`: "open" = invited or playing, "finished" = history); POST `{ handle }` invites a user. */
  game3xMatches: (filters: { status?: string; limit?: number } = {}): string => url(`${apiURL}/game3x/matches`, filters),
  game3xMatch: (matchId: number): string => `${apiURL}/game3x/matches/${matchId}`,
  /** POST: accept / decline (the inviter: cancel) an invitation, resign, rematch, or `move` `{ piece_id, to, move_count }`. */
  game3xMatchAction: (matchId: number, action: "accept" | "decline" | "resign" | "rematch" | "move"): string =>
    `${apiURL}/game3x/matches/${matchId}/${action}`,
  game3xStats: `${apiURL}/game3x/stats`,
  /** POST sends / accepts a friend request, DELETE removes the friend or the request. */
  friendship: (handle: string): string => `${apiURL}/profiles/${encodeURIComponent(handle)}/friendship`,
  /** POST blocks the user, DELETE unblocks them. */
  blockUser: (handle: string): string => `${apiURL}/profiles/${encodeURIComponent(handle)}/block`,
  blockedUsers: `${apiURL}/profiles/me/blocked?limit=100`,

  // --- Notifications (new API; live on the websocket, see components/notifications/hooks) ---
  /** Newest first; `before` (a notification id) gives the older ones. DELETE removes the read ones. */
  notifications: (filters: { before?: number; limit?: number } = {}): string =>
    url(`${apiURL}/notifications`, { limit: 20, ...filters }),
  notification: (notificationId: number): string => `${apiURL}/notifications/${notificationId}`,
  notificationsReadAll: `${apiURL}/notifications/read-all`,

  // --- Visitors ---
  /** POST creates the visitor of this device; PUT `/visitors/<id>` saves its state. */
  visitors: `${apiURL}/visitors`,
  visitor: (visitorId: string, newVisit = false): string => url(`${apiURL}/visitors/${visitorId}`, { new_visit: newVisit || undefined }),
  /** POST page views, Core Web Vitals and JavaScript errors of the visitor (backend/visitors/events.py). */
  visitorEvents: (visitorId: string): string => `${apiURL}/visitors/${visitorId}/events`,

  // --- Technologies (backend/technologies) ---
  /** The average rating and the number of votes of every rated technology. */
  technologyRatings: `${apiURL}/technologies/ratings`,
  /** GET (with `?visitor=` for the visitor's own rating), PUT `{visitor, rating}` and DELETE `{visitor}`. */
  technologyRating: (technologyId: string, visitorId?: string | null): string =>
    url(`${apiURL}/technologies/${technologyId}/rating`, { visitor: visitorId || undefined }),

  // --- Hadith (backend/hadith) ---
  /** Every book with its chapters and counts. */
  hadithBooks: `${apiURL}/hadith/books`,
  /**
   * One page (1-based) of a book after the filters: `section` a chapter id, `q` words, `level` a grade, `order` book | reverse | shortest | longest.
   * No `book`: every book (of `tradition`), in their order.
   */
  hadithList: (params: { book?: string; tradition?: string; section?: string; q?: string; level?: string; translated?: string; narrator?: string; order?: string; page: number; limit: number }): string =>
    url(`${apiURL}/hadith`, {
      ...params,
      narrator: params.narrator || undefined,
      translated: params.translated || undefined,
      book: params.book || undefined,
      tradition: params.tradition === "all" ? undefined : params.tradition,
      section: params.section || undefined,
      q: params.q || undefined,
      level: params.level === "all" ? undefined : params.level,
      order: params.order === "book" ? undefined : params.order,
    }),
  /** How many hadith of each book match a search of every book: `{ items: { book, count }[], count }`. */
  hadithCounts: (params: { tradition?: string; q?: string; level?: string; translated?: string; narrator?: string }): string =>
    url(`${apiURL}/hadith/counts`, {
      narrator: params.narrator || undefined,
      translated: params.translated || undefined,
      tradition: params.tradition === "all" ? undefined : params.tradition,
      q: params.q || undefined,
      level: params.level === "all" ? undefined : params.level,
    }),
  /** Hadith by their ids ("<book>:<number>"), in the order asked. */
  hadithByIds: (ids: string[]): string => url(`${apiURL}/hadith/ids`, { ids: ids.join(",") }),
  hadithRandom: (book: string): string => url(`${apiURL}/hadith/random`, { book }),
  /** The hadith a reader means by a number or the book's reference ("12:3"): `{ number, reference }`. */
  hadithFind: (book: string, n: string): string => url(`${apiURL}/hadith/find`, { book, n }),
  /** The hadith of the day in a book: the same for everyone all day (UTC). */
  hadithDaily: (book: string): string => url(`${apiURL}/hadith/daily`, { book }),
  /** Every hadith's book and number, a slice at a time (the sitemaps): `{ items: [book, number][], count }`. */
  hadithNumbers: (offset: number, limit: number): string => url(`${apiURL}/hadith/numbers`, { offset, limit }),
  /** Admins. POST `{ items: [{ id, language: fa | es | ru, text }] }` saves translations (an empty text removes one). */
  hadithTranslations: `${apiURL}/hadith/translations`,
  /** Admins: the next hadith of a book without a translation (fa, es, ru), after the hadith `after`: `{ number, reference, remaining }`. */
  hadithUntranslated: (book: string, language: string, after = ""): string =>
    url(`${apiURL}/hadith/untranslated`, { book, language, after: after || undefined }),
  /** One hadith with its book and the hadith before and after it. PATCH (admins) corrects its texts and translations. */
  hadithItem: (book: string, number: string): string => `${apiURL}/hadith/${encodeURIComponent(book)}/${encodeURIComponent(number)}`,
  /** The changes admins made to a hadith, newest first (admins). */
  hadithHistory: (book: string, number: string, limit = 50): string =>
    url(`${apiURL}/hadith/${encodeURIComponent(book)}/${encodeURIComponent(number)}/history`, { limit }),

  // --- Misc ---
  getCities: `/api/cities/`,
  /** The favorites of the logged in user, 100 a page (the favorites page loads every page and filters them itself). POST adds one. */
  favorites: (page = 1): string => url(`${apiURL}/favorites`, { limit: 100, page }),
  /** POST `{ items }`: adds several favorites at once (those already saved are kept). */
  favoritesBulk: `${apiURL}/favorites/bulk`,
  /** DELETE removes every favorite of this kind. */
  favoritesOfKind: (kind: string): string => `${apiURL}/favorites/kinds/${encodeURIComponent(kind)}`,
  favoritesBase: `${apiURL}/favorites`,
  /** DELETE removes the favorite of this object (the heart of the cards). */
  favoriteOf: (kind: string, objectId: string | number): string => url(`${apiURL}/favorites`, { kind, object_id: objectId }),
  favorite: (favoriteId: number): string => `${apiURL}/favorites/${favoriteId}`,

  // --- Admin ---
  /**
   * The visitors (admins). `kind`: all / users / anonymous / admins; `order`: last_seen / newest / oldest;
   * `country`: ISO code; `device`: desktop / mobile / tablet / bot (empty: all).
   */
  adminVisitors: (filters: { query: string; kind: string; order: string; page: number; limit: number; country: string; device: string }): string =>
    url(`${apiURL}/admin/visitors`, { ...filters, country: filters.country || undefined, device: filters.device || undefined }),
  /** How many visitors per country and per device (admins), for the same search and kind. */
  adminVisitorsSummary: (filters: { query: string; kind: string }): string => url(`${apiURL}/admin/visitors/summary`, filters),
  /** Visits of the last `days` days (admins): totals, every day, top countries / devices / pages / sources. */
  adminVisitStats: (days: number): string => url(`${apiURL}/admin/visitors/stats`, { days }),
  adminVisitor: (visitorId: string): string => `${apiURL}/admin/visitors/${visitorId}`,
  /** Core Web Vitals of the last `days` days (admins); `device`: desktop / mobile / tablet (empty: all). */
  adminWebVitals: (days: number, device: string): string => url(`${apiURL}/admin/visitors/vitals`, { days, device: device || undefined }),
  /** JavaScript errors of the last `days` days, one row per message (admins). DELETE with `message` (or none: all). */
  adminClientErrors: (filters: { days: number; page: number; limit: number }): string => url(`${apiURL}/admin/visitors/errors`, filters),
  adminClientErrorsDelete: (message: string): string => url(`${apiURL}/admin/visitors/errors`, { message: message || undefined }),
  /** Every account and its profile (admins); `includePasswords` adds the password hashes. */
  /** POST `{ users }` adds the accounts that do not exist yet (admins). */
  /** The datasets of a backup (superusers): their tables and rows. */
  adminDatasets: `${apiURL}/admin/data/datasets`,
  /** A backup of the datasets (all when none are given); `includePasswords` adds the password hashes. */
  adminDataExport: (datasets: string[], includePasswords = false): string =>
    url(`${apiURL}/admin/data/export`, { datasets: datasets.join(",") || undefined, include_passwords: includePasswords || undefined }),
  /** POST `{ objects }` restores a backup (superusers). */
  adminDataImport: `${apiURL}/admin/data/import`,

  // --- Prayer / tools ---
  timesPrayer: (filters: {
    date: string;
    city: string | null;
    method: number | string;
    country: string | null;
  }): string => url(`/api/prayer-times`, filters),
  /** Texts of the typing speed test (src/app/api/tst). */
  typingTest: ({
    level,
    language,
    textType,
  }: {
    level: number;
    language: string;
    textType: string;
  }): string =>
    url(`/api/tst`, {
      level,
      language,
      text_type: textType,
    }),

  // --- Posts ---
  // the new API: every logged in user can read and write posts (only the author edits / deletes)
  posts: (filters: PostsFiltersTypes): string => url(`${apiURL}/posts`, postsQuery(filters)),
  profilePosts: (filters: ProfilePostsFiltersTypes & { domain: string }): string => {
    const { domain, ...rest } = filters;
    return url(`${apiURL}/posts`, { ...postsQuery(rest), author: domain });
  },
  post: ({ post_id }: { post_id: number | string | undefined }): string => `${apiURL}/posts/${post_id}`,
  postComments: ({ post_id }: { post_id: number }): string => url(`${apiURL}/posts/${post_id}/comments`, { limit: 100 }),
  postComment: ({ postId, commentId }: { postId: number; commentId: number }): string =>
    `${apiURL}/posts/${postId}/comments/${commentId}`,
  /** PUT `{ reaction: "like" | "dislike" }` sets it, DELETE removes it. */
  postReaction: ({ postId }: { postId: number }): string => `${apiURL}/posts/${postId}/reaction`,
  postCommentReaction: ({ postId, commentId }: { postId: number; commentId: number }): string =>
    `${apiURL}/posts/${postId}/comments/${commentId}/reaction`,

  // --- New API: quotes, their authors, articles, images ---
  /** POST adds a quote (admins). */
  quotesCreate: `${apiURL}/quotes`,
  quotes: ({ author_name: _name, ...filters }: QuotesFiltersTypes): string => url(`${apiURL}/quotes`, filters),
  quotesRandom: (filters: { language?: string; category?: string; with_translations?: boolean } = {}): string => url(`${apiURL}/quotes/random`, filters),
  quote: (quoteId: number): string => `${apiURL}/quotes/${quoteId}`,
  /** POST likes, DELETE removes the like. */
  quoteLike: (quoteId: number): string => `${apiURL}/quotes/${quoteId}/like`,
  authors: (filters: { query?: string; order?: "name" | "quotes" | "newest"; page?: number; limit?: number } = {}): string =>
    url(`${apiURL}/quotes/authors`, filters),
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
    // the site's own gallery is the API's default: no `provider` in the URL (the server prefetch uses the same URL)
    url(`${apiURL}/images`, { ...filters, provider: filters.provider && filters.provider !== "site" ? filters.provider : undefined }),
  /** POST adds an external image by its link (admins). */
  imagesCreate: `${apiURL}/images`,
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
  /** The quote of the tracker page (204: none). */
  trackerQuote: (trackerId: number | string): string => `${apiURL}/trackers/${trackerId}/quote`,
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

  movie_detail: ({ movie_id }: { movie_id: string | undefined }): string =>
    url(`${movies_endpoint}/movie_details.json`, { movie_id, with_images: true, with_cast: true }),
  movie_suggestions: ({
    movie_id,
  }: {
    movie_id: number | string | undefined;
  }): string => url(`${movies_endpoint}/movie_suggestions.json`, { movie_id }),
  moviesList: (filters: MoviesFiltersTypes): string => {
    const { rating, ...rest } = filters;
    return url(`${movies_endpoint}/list_movies.json`, {
      ...rest,
      minimum_rating: rating,
    });
  },



  // The books API (src/app/api/books/route.ts) asks the libraries and answers in one shape.
  booksList: (filters: BooksFiltersTypes): string =>
    url(`/api/books`, filters),
  bookDetails: ({
    book_id,
    library_id,
  }: {
    book_id: string;
    library_id: string | undefined;
  }): string => {
    if (!book_id || !library_id) return "";
    return url(`/api/books`, { library: library_id, id: book_id });
  },
} as const;