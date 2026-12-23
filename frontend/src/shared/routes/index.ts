export const AppRoutes = {
    home: "/",
    admin: "/admin",
    admin_providers: "/admin/providers",
    apps: "/apps",
    myProfile: "/profile",
    /** The account settings of the logged in user: names, address, email, password, deletion. */
    profileSettings: "/profile/settings",
    /** What the site keeps about visitors (privacy.json). */
    privacy: "/privacy",
    determinant: "/determinant",
    stopwatch: "/stopwatch",
    html_compiler: "/html-compiler",
    javascript_compiler: "/javascrip-compiler",
    zipRecover: "/zip-recover",
    passwordStrength: "/password-strength",
    markdownEditor: "/markdown-editor",
    qrStudio: "/qr-studio",
    technologies: "/technologies",
    cars: "/cars",
    /** Tech news from free RSS/Atom feeds, in the language the visitor picks. */
    news: "/news",
    /** Maps: an interactive world map (?lat=..&lng=..&z=.. keeps the view). */
    maps: "/maps",
    /** Side-by-side comparison of up to three cars (?cars=a,b,c). */
    cars_compare: "/cars/compare",
    prayer_times: "/prayer-times",
    calendar: "/calendar",
    hadith: "/hadith",
    typing_test: "/typing-speed-test",
    game3x: "/3x",
    funMath: "/fun-math",
    numberGrid: "/number-grid",
    snake_game: "/snake",
    calculator: "/calculator",
    quran: "/quran",
    quran_search: "/quran/search",
    quran_bookmarks: "/quran/bookmarks",
    movies: "/movies",
    books: "/books",
    images: "/images",
    articles: "/articles",
    favorites: "/favorites",
    progressTracker: "/progress-tracker",
    users: "/users",
    posts: "/posts",
    messages: "/messages",
    notifications: "/notifications",
    languages: "/languages",
    quotes: "/quotes",
    travelingSalesmanProblem: "/traveling-salesman-problem",
    userFriends: "/profile/friends",
    language_course: ({ lang, course_id }: { lang: string, course_id: number | string }): string => `/languages/${lang}/courses/${course_id}`,
    language_review: ({ lang }: { lang: string }): string => `/languages/${lang}/review`,
    language_lesson: ({ lang, lesson_id }: { lang: string, lesson_id: number | string }): string => `/languages/${lang}/lessons/${lesson_id}`,
    quran_surah: ({ surah, ayah }: { surah: number | string, ayah?: number | string }): string => `/quran/surah/${surah}${ayah ? `#ayah-${ayah}` : ""}`,
    /** The contents of one hadith book: its chapters. */
    hadith_book: (book: string): string => `/hadith/${book}`,
    /** One hadith on its own page. */
    hadith_item: ({ book, number }: { book: string, number: string }): string => `/hadith/${book}/${encodeURIComponent(number)}`,
    search: ({ query }: { query: string }): string => `/search?q=${query}`,
    currency_converter: ({ from, to }: { from: string, to: string }): string => `/currency-converter/${from}-${to}`,
    unit_converter: "/unit-converter",
    base_converter: "/base-converter",
    unit_converter_category: ({ category }: { category: string }): string => `/unit-converter/${category}`,
    /** One technology of the Technologies catalogue. */
    technology: (id: string): string => `/technologies/${id}`,
    /** The technologies of one category (languages, databases...). */
    technologies_category: (category: string): string => `/technologies/category/${category}`,
    /** The technologies used in one field of work (frontend, data, devops...). */
    technologies_field: (field: string): string => `/technologies/field/${field}`,
    /** The step-by-step learning map of one field. */
    technologies_field_map: (field: string): string => `/technologies/field/${field}/map`,
    /** One car of the Cars catalog. */
    car: (id: string): string => `/cars/${id}`,
    /** The page of one car maker, with its facts and models. */
    car_company: (company: string): string => `/cars/company/${company}`,
    movie: ({ movie_slug, movie_id }: { movie_slug: string, movie_id: number | string }): string => `/movies/${movie_id}/${movie_slug}`,
    article: ({ article_id, article_slug }: { article_id: number | string, article_slug: string }): string => `/articles/${article_id}/${article_slug}`, //if you want to change this, then change articles path in database '/articles/article_id;
    tracker: ({ tracker_id }: { tracker_id: number }): string => `/progress-tracker/${tracker_id}`,
    post: ({ post_id, params }: { post_id: number, params?: string }): string => `/posts/${post_id}${params ? "?" + params : ""}`,
    profile: ({ domain }: { domain: string }): string => `/users/${domain}`,
    book: ({ library_id, book_id }: { library_id: string | number, book_id: string | number }): string => `/books/${library_id}/${book_id}`,
}