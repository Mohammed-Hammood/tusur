import type { ComponentType } from "react"
import {
    AE, AT, AU, BR, CA, CH, CN, CZ, DE, DK, FI, FR, GB, IE, IN, IT, JP, KR, NL, NO, NZ, RU, SE, TW, US,
} from "country-flag-icons/react/3x2"
import { RiAndroidLine, RiAppleLine, RiCheckboxCircleLine, RiCloseCircleLine, RiErrorWarningLine, RiToolsLine, RiGithubLine, RiGitlabLine, RiGlobalLine, RiMacLine, RiNpmjsLine, RiWindowsLine } from "react-icons/ri"
import { SiCodeberg, SiElixir, SiLinux, SiNuget, SiPackagist, SiPypi, SiRubygems, SiRust } from "react-icons/si"
import type { TechnologyCountryId, TechnologyPlatform, TechnologyRepositoryPlatform, TechnologyStatus } from "../types"

/** An icon or a flag drawn before an option of a filter select. */
export type OptionIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>

export const PLATFORM_ICONS: Readonly<Record<TechnologyPlatform, OptionIcon>> = {
    web: RiGlobalLine,
    windows: RiWindowsLine,
    macos: RiMacLine,
    linux: SiLinux,
    android: RiAndroidLine,
    ios: RiAppleLine,
}

/** Active, maintenance only, deprecated, discontinued. */
export const STATUS_ICONS: Readonly<Record<TechnologyStatus, OptionIcon>> = {
    active: RiCheckboxCircleLine,
    maintenance: RiToolsLine,
    deprecated: RiErrorWarningLine,
    discontinued: RiCloseCircleLine,
}

/** The logo of each code host and package registry. */
export const SOURCE_ICONS: Readonly<Record<TechnologyRepositoryPlatform, OptionIcon>> = {
    github: RiGithubLine,
    gitlab: RiGitlabLine,
    codeberg: SiCodeberg,
    npm: RiNpmjsLine,
    pypi: SiPypi,
    crates: SiRust,
    rubygems: SiRubygems,
    packagist: SiPackagist,
    nuget: SiNuget,
    hex: SiElixir,
}

/** The flag of each country of origin (3:2 SVG flags, drawn the same on every system). */
export const COUNTRY_FLAGS: Readonly<Record<TechnologyCountryId, OptionIcon>> = {
    us: US, ru: RU, fr: FR, cn: CN, gb: GB, fi: FI, ca: CA, nl: NL, no: NO, cz: CZ, au: AU,
    de: DE, kr: KR, jp: JP, in: IN, se: SE, br: BR, nz: NZ, ch: CH, dk: DK, it: IT,
    tw: TW, ae: AE, at: AT, ie: IE,
}
