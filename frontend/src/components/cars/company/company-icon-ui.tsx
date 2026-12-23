import { RiCarLine } from "react-icons/ri"
import { cn } from "@/shared/lib"
import { COMPANY_ICON_PATHS, COMPANY_ICON_VIEWBOXES } from "../constants/company-icons"
import type { CarCompanyId } from "../types"

/** The mark of a company. One colour (`currentColor`), so it follows the theme; hidden from screen readers because the name always sits next to it. */
export function CompanyIcon({ company, className }: { company: CarCompanyId; className?: string }) {
    const path = COMPANY_ICON_PATHS[company]
    if (!path) return <RiCarLine aria-hidden="true" className={cn("shrink-0", className)} />
    return (
        <svg viewBox={COMPANY_ICON_VIEWBOXES[company] ?? "0 0 24 24"} fill="currentColor" aria-hidden="true" focusable="false" className={cn("shrink-0", className)}>
            <path d={path} />
        </svg>
    )
}
