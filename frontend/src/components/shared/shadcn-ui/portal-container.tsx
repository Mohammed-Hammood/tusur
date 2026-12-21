"use client"

import { createContext, useContext } from "react"

/**
 * Radix portals render in <body>. A mini-app with its own scoped theme (e.g. the
 * Quran app: CSS variables on a wrapper element) provides its wrapper here, so
 * popovers, selects and sheets render inside it and keep the theme.
 * Without a provider they render in <body>, as usual.
 */
const PortalContainerContext = createContext<HTMLElement | null>(null)

export const PortalContainerProvider = PortalContainerContext.Provider

export function usePortalContainer(): HTMLElement | undefined {
  return useContext(PortalContainerContext) ?? undefined
}

/**
 * The theme class ("dark", or "") that content portalled out of a themed box must carry.
 * A modal in its dark theme puts `dark` on its own panel, not on the page: its selects and popovers
 * render in <body>, outside the panel, so they add this class themselves to look the same.
 */
const PortalThemeContext = createContext<string>("")

export const PortalThemeProvider = PortalThemeContext.Provider

export function usePortalTheme(): string {
  return useContext(PortalThemeContext)
}
