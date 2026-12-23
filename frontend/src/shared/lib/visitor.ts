import type { ProfileTypes, VisitorTypes } from "@/shared/types";
import { VisitorDefaultData } from "@/shared/constants";

const isBrowser: boolean = typeof window !== 'undefined';

export class Visitor {
    __name__: string = 'wot:visitor';
    private data: VisitorTypes = isBrowser ? JSON.parse(localStorage.getItem(this.__name__) || JSON.stringify(VisitorDefaultData)) : structuredClone(VisitorDefaultData); // a copy: the constant is shared by every request on the server
    preRender: boolean = typeof window === 'undefined';
    save: () => void;
   
    constructor(profile?: ProfileTypes | null) {
        this.save = (): void => { typeof window === 'undefined' ? {} : localStorage.setItem(this.__name__, JSON.stringify(this.data)) };
        if (profile) {

            this.data.user = {
                id: profile.user.id,
                email: profile.user.email,
                is_admin: profile.user.is_staff,
                is_staff: profile.user.is_staff,
                is_active: profile.user.is_active,
                last_name: profile.last_name,
                first_name: profile.first_name,
            }
        }

        this.save();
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
    setFirstVisit(value?: boolean) {
        this.data.firstVisit = typeof value !== 'undefined' ? value : false;
        this.save();
    }
}
