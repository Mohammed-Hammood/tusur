"use client"
import { useCalendarStore } from "../store"

/** The offset of the Hijri dates on the page: the Shia one when the Shia filter is on, otherwise the Sunni one. */
export const useDisplayOffset = (): number =>
    useCalendarStore((state) => (state.school === "shia" ? state.shiaOffset : state.sunniOffset))
