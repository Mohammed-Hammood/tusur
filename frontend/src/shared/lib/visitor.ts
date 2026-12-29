import { ArticleHistoryItemT, TrackerHistoryItemT, VisitorTypes } from "@/shared/types";
import { VisitorDefaultData } from "@/shared/constants";

const isBrowser: boolean = typeof window !== 'undefined';

/** Articles kept in the "Recently read" list (the page shows them without the one being read). */
export const ARTICLES_HISTORY_LIMIT = 11;
/** Trackers kept per account in the "Recently visited" list. */
export const TRACKERS_HISTORY_LIMIT = 10;

export class Visitor {
    __name__: string = 'visitor16';
    private data: VisitorTypes = isBrowser ? JSON.parse(localStorage.getItem(this.__name__) || JSON.stringify(VisitorDefaultData)) : structuredClone(VisitorDefaultData); // a copy: the constant is shared by every request on the server
    preRender: boolean = typeof window === 'undefined';
    save: () => void;
   
    constructor() {
        this.save = (): void => { typeof window === 'undefined' ? {} : localStorage.setItem(this.__name__, JSON.stringify(this.data)) };
    }
    setVisitedPage(path: string) {
        const visited = this.data.visited_pages.find((item) => item.path === path);
        const dateTimeNow = new Date().toString();
        if (visited) {
            this.data.visited_pages = this.data.visited_pages.map((item) => {
                if (item.path === visited.path) return { ...item, last_time_visited_at: dateTimeNow, times: visited.times + 1 }
                return item
            })
        } else {
            this.data.visited_pages.push({ path: path, first_time_visited_at: dateTimeNow, last_time_visited_at: dateTimeNow, times: 1 });
        }
        this.save();
    }
    /** Pages opened on this device (path with the locale prefix, last visit, number of visits). */
    getVisitedPages(): VisitorTypes['visited_pages'] {
        return this.data.visited_pages ?? [];
    }
    getData() {
        return this.data;
    }
    /** Settings saved by older versions miss newer sections (e.g. `cards`): they are filled from the defaults. */
    getSettings() {
        const defaults: Record<string, any> = VisitorDefaultData.settings;
        const saved: Record<string, any> = this.data.settings ?? {};
        const merged: Record<string, any> = {};
        for (const key of Object.keys(defaults)) {
            merged[key] = typeof defaults[key] === "object" && defaults[key] !== null && !Array.isArray(defaults[key])
                ? { ...defaults[key], ...(saved[key] ?? {}) }
                : (saved[key] ?? defaults[key]);
        }
        this.data.settings = merged as VisitorTypes['settings'];
        return this.data.settings;
    }
    setSettings(settings: VisitorTypes['settings']) {
        this.data.settings = settings;

        const timestamp = new Date().getTime();

        document.cookie = `settings=${encodeURIComponent(JSON.stringify(settings))}; expires=${new Date(timestamp + 31104000000).toUTCString()}; path=/; SameSite=Lax`;

        this.save();
    }
    /** Articles opened on this device, newest first. */
    getArticlesHistory(): ArticleHistoryItemT[] {
        return Array.isArray(this.data.articles_history) ? this.data.articles_history : [];
    }
    /** Puts an article at the top of the list (once) and keeps the newest ARTICLES_HISTORY_LIMIT. */
    addArticleHistory(item: Omit<ArticleHistoryItemT, "opened">): ArticleHistoryItemT[] {
        this.data.articles_history = [
            { ...item, opened: new Date().toISOString() },
            ...this.getArticlesHistory().filter(saved => saved.id !== item.id),
        ].slice(0, ARTICLES_HISTORY_LIMIT);
        this.save();
        return this.data.articles_history;
    }
    removeArticleHistory(id: number): ArticleHistoryItemT[] {
        this.data.articles_history = this.getArticlesHistory().filter(item => item.id !== id);
        this.save();
        return this.data.articles_history;
    }
    clearArticlesHistory(): ArticleHistoryItemT[] {
        this.data.articles_history = [];
        this.save();
        return [];
    }
    /** The trackers of `userId` opened on this device, newest first. */
    getTrackersHistory(userId: number): TrackerHistoryItemT[] {
        const all = Array.isArray(this.data.trackers_history) ? this.data.trackers_history : [];
        return all.filter(item => item.user_id === userId);
    }
    /** Puts a tracker at the top of its account's list (once), keeping TRACKERS_HISTORY_LIMIT per account. */
    addTrackerHistory(item: Omit<TrackerHistoryItemT, "visited">): TrackerHistoryItemT[] {
        const all = Array.isArray(this.data.trackers_history) ? this.data.trackers_history : [];
        const mine = [
            { ...item, visited: new Date().toISOString() },
            ...all.filter(saved => saved.user_id === item.user_id && saved.id !== item.id),
        ].slice(0, TRACKERS_HISTORY_LIMIT);
        this.data.trackers_history = [...mine, ...all.filter(saved => saved.user_id !== item.user_id)];
        this.save();
        return mine;
    }
    removeTrackerHistory(userId: number, id: number): TrackerHistoryItemT[] {
        const all = Array.isArray(this.data.trackers_history) ? this.data.trackers_history : [];
        this.data.trackers_history = all.filter(item => !(item.user_id === userId && item.id === id));
        this.save();
        return this.getTrackersHistory(userId);
    }
    clearTrackersHistory(userId: number): TrackerHistoryItemT[] {
        const all = Array.isArray(this.data.trackers_history) ? this.data.trackers_history : [];
        this.data.trackers_history = all.filter(item => item.user_id !== userId);
        this.save();
        return [];
    }
    setFirstVisit(value?: boolean) {
        this.data.firstVisit = typeof value !== 'undefined' ? value : false;
        this.save();
    }
}
