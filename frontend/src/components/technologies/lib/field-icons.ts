import type { IconType } from "react-icons"
import {
    RiAndroidLine, RiAppleLine, RiBrainLine, RiBrushLine, RiBugLine, RiComputerLine, RiCpuLine, RiDatabase2Line, RiGamepadLine,
    RiInfinityLine, RiLayoutLine, RiLinksLine, RiRobot2Line, RiRouterLine, RiServerLine, RiShieldKeyholeLine, RiSmartphoneLine,
} from "react-icons/ri"
import type { FieldId } from "./fields"

/** An icon for each field of work, shown in the field select and the field links. */
export const FIELD_ICONS: Readonly<Record<FieldId, IconType>> = {
    design: RiBrushLine,
    cybersecurity: RiShieldKeyholeLine,
    qa: RiBugLine,
    data: RiDatabase2Line,
    gamedev: RiGamepadLine,
    embedded: RiCpuLine,
    frontend: RiLayoutLine,
    backend: RiServerLine,
    android: RiAndroidLine,
    ios: RiAppleLine,
    mobile: RiSmartphoneLine,
    devops: RiInfinityLine,
    ai: RiRobot2Line,
    machine_learning: RiBrainLine,
    networking: RiRouterLine,
    desktop: RiComputerLine,
    blockchain: RiLinksLine,
}
