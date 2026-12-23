import type { TFunction } from "i18next"
import { CAR_COMPANIES } from "../constants"
import type {
    CarBodyId,
    CarCountryId,
    CarDrivetrain,
    CarEngineLayout,
    CarFuel,
    CarSeatGroup,
    CarSegment,
    CarTag,
    CarTransmission,
    ListFilterKey,
} from "../types"

/** The text of one value of a list filter. The values come from the lists in ../constants, so the keys exist in every language. */
export function listFilterLabel(t: TFunction<"cars">, key: ListFilterKey, value: string): string {
    switch (key) {
        case "companies":
            return CAR_COMPANIES.find((company) => company.id === value)?.name ?? value
        case "countries":
            return t(`country_${value as CarCountryId}`)
        case "bodies":
            return t(`body_${value as CarBodyId}`)
        case "layouts":
            return t(`layout_${value as CarEngineLayout}`)
        case "fuels":
            return t(`fuel_${value as CarFuel}`)
        case "drivetrains":
            return t(`drive_${value as CarDrivetrain}`)
        case "transmissions":
            return t(`gearbox_${value as CarTransmission}`)
        case "segments":
            return t(`segment_${value as CarSegment}`)
        case "seats":
            return t(`seats_${value as CarSeatGroup}`)
        case "tags":
            return t(`tag_${value as CarTag}`)
    }
}
