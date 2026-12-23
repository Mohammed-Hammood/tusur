import type { IconType } from "react-icons"
import {
    RiArrowRightUpLine,
    RiBattery2ChargeLine,
    RiCompass3Line,
    RiDashboard3Line,
    RiDropLine,
    RiFlashlightLine,
    RiFontSize,
    RiGasStationLine,
    RiHardDrive2Line,
    RiLayoutGridLine,
    RiLoopRightLine,
    RiPlugLine,
    RiPulseLine,
    RiRocketLine,
    RiRulerLine,
    RiScales3Line,
    RiSpeedLine,
    RiStackLine,
    RiTempHotLine,
    RiTimeLine,
    RiWaterFlashLine,
    RiWifiLine,
} from "react-icons/ri"
import type { TFunction } from "i18next"
import type { UnitCategoryT, UnitDefT } from "../constants"

export const CATEGORY_ICONS: Record<UnitCategoryT, IconType> = {
    length: RiRulerLine,
    area: RiLayoutGridLine,
    volume: RiDropLine,
    mass: RiScales3Line,
    temperature: RiTempHotLine,
    time: RiTimeLine,
    speed: RiSpeedLine,
    acceleration: RiRocketLine,
    data: RiHardDrive2Line,
    data_rate: RiWifiLine,
    pressure: RiDashboard3Line,
    energy: RiFlashlightLine,
    power: RiPlugLine,
    force: RiArrowRightUpLine,
    torque: RiLoopRightLine,
    angle: RiCompass3Line,
    frequency: RiPulseLine,
    fuel: RiGasStationLine,
    density: RiStackLine,
    flow: RiWaterFlashLine,
    charge: RiBattery2ChargeLine,
    typography: RiFontSize,
}

/** Translated name of a category ("Length"). */
export const categoryName = (t: TFunction, category: UnitCategoryT): string => t(`category_${category}`)

/** Translated name of a unit ("Kilometer"). */
export const unitName = (t: TFunction, category: UnitCategoryT, unit: UnitDefT): string => t(`unit_${category}_${unit.id}`)

/** "Kilometer (km)": the name first, so typing in the open list jumps to it. */
export const unitLabel = (t: TFunction, category: UnitCategoryT, unit: UnitDefT): string =>
    `${unitName(t, category, unit)} (${unit.symbol})`

/**
 * Numbers and symbols always read left to right. The `dir` attribute alone is not enough here,
 * because the global style sets `direction: inherit` on every element.
 */
export const LTR = "inline-block [direction:ltr] [unicode-bidi:isolate]"
