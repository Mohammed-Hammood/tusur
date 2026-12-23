import type { IconType } from "react-icons"
import {
    RiApps2Line, RiBarChartBoxLine, RiBugLine, RiCpuLine, RiGamepadLine, RiMailSendLine, RiPaletteLine, RiPlayCircleLine, RiBuilding2Line, RiCloudLine, RiCodeBoxLine, RiCodeSSlashLine, RiComputerLine, RiDatabase2Line,
    RiExchangeLine, RiGlobalLine, RiInfinityLine, RiLayoutMasonryLine, RiRobot2Line, RiServerLine, RiShieldKeyholeLine,
    RiStackLine, RiToolsLine,
} from "react-icons/ri"
import type { TechnologyCategoryId } from "../types"

/** The icon of each category (category filter and category links). */
export const CATEGORY_ICONS: Record<TechnologyCategoryId, IconType> = {
    language: RiCodeSSlashLine,
    library: RiStackLine,
    framework: RiLayoutMasonryLine,
    server: RiServerLine,
    hosting: RiCloudLine,
    database: RiDatabase2Line,
    os: RiComputerLine,
    ide: RiCodeBoxLine,
    tool: RiToolsLine,
    application: RiApps2Line,
    design: RiPaletteLine,
    game_engine: RiGamepadLine,
    data: RiBarChartBoxLine,
    runtime: RiPlayCircleLine,
    hardware: RiCpuLine,
    message_broker: RiMailSendLine,
    devops: RiInfinityLine,
    security: RiShieldKeyholeLine,
    networking: RiGlobalLine,
    testing: RiBugLine,
    protocol: RiExchangeLine,
    ai: RiRobot2Line,
    company: RiBuilding2Line,
}
