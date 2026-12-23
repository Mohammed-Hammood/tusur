import { cn } from "@/shared/lib"
import type { CarCountryId } from "../types"

/** Simple flags on a 3:2 canvas. Every country of `CAR_COMPANIES` needs one: the type fails to compile when a country is added without it. */
const FLAGS: Record<CarCountryId, React.ReactNode> = {
    de: (
        <>
            <rect width="24" height="16" fill="#000000" />
            <rect y="5.33" width="24" height="10.67" fill="#DD0000" />
            <rect y="10.67" width="24" height="5.33" fill="#FFCE00" />
        </>
    ),
    cn: (
        <>
            <rect width="24" height="16" fill="#DE2910" />
            <polygon points="4.00,1.60 4.56,3.22 6.28,3.26 4.91,4.30 5.41,5.94 4.00,4.96 2.59,5.94 3.09,4.30 1.72,3.26 3.44,3.22" fill="#FFDE00" />
        </>
    ),
    in: (
        <>
            <rect width="24" height="16" fill="#FF9933" />
            <rect y="5.33" width="24" height="5.34" fill="#FFFFFF" />
            <rect y="10.67" width="24" height="5.33" fill="#138808" />
            <circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" strokeWidth="0.5" />
        </>
    ),
    kr: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <path d="M9 8a3 3 0 0 1 6 0z" fill="#CD2E3A" />
            <path d="M9 8a3 3 0 0 0 6 0z" fill="#0047A0" />
            {[
                [3.2, 3.2, 45],
                [20.8, 3.2, -45],
                [3.2, 12.8, -45],
                [20.8, 12.8, 45],
            ].map(([x, y, angle]) => (
                <g key={`${x}-${y}`} transform={`rotate(${angle} ${x} ${y})`}>
                    <rect x={x - 1.6} y={y - 1} width="3.2" height="0.5" fill="#000000" />
                    <rect x={x - 1.6} y={y - 0.25} width="3.2" height="0.5" fill="#000000" />
                    <rect x={x - 1.6} y={y + 0.5} width="3.2" height="0.5" fill="#000000" />
                </g>
            ))}
        </>
    ),
    se: (
        <>
            <rect width="24" height="16" fill="#006AA7" />
            <rect x="7.5" width="3" height="16" fill="#FECC00" />
            <rect y="6.5" width="24" height="3" fill="#FECC00" />
        </>
    ),
    fr: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect width="8" height="16" fill="#0055A4" />
            <rect x="16" width="8" height="16" fill="#EF4135" />
        </>
    ),
    it: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect width="8" height="16" fill="#009246" />
            <rect x="16" width="8" height="16" fill="#CE2B37" />
        </>
    ),
    cz: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect y="8" width="24" height="8" fill="#D7141A" />
            <polygon points="0,0 12,8 0,16" fill="#11457E" />
        </>
    ),
    ro: (
        <>
            <rect width="24" height="16" fill="#FCD116" />
            <rect width="8" height="16" fill="#002B7F" />
            <rect x="16" width="8" height="16" fill="#CE1126" />
        </>
    ),
    gb: (
        <>
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="2.4" />
            <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="0.9" />
            <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="4.2" />
            <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="2.4" />
        </>
    ),
    ru: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <rect y="5.33" width="24" height="5.34" fill="#0039A6" />
            <rect y="10.67" width="24" height="5.33" fill="#D52B1E" />
        </>
    ),
    jp: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            <circle cx="12" cy="8" r="4.8" fill="#BC002D" />
        </>
    ),
    us: (
        <>
            <rect width="24" height="16" fill="#FFFFFF" />
            {[0, 2, 4, 6, 8, 10, 12].map((row) => (
                <rect key={row} y={(row * 16) / 13} width="24" height={16 / 13} fill="#B22234" />
            ))}
            <rect width="10.2" height="8.6" fill="#3C3B6E" />
            {[0, 1, 2, 3].flatMap((row) =>
                [0, 1, 2].map((col) => <circle key={`${row}-${col}`} cx={2 + col * 3 + (row % 2) * 1.5} cy={1.6 + row * 1.9} r="0.5" fill="#FFFFFF" />),
            )}
        </>
    ),
}

/** The flag of a country. Decorative (the country name always sits next to it), so it is hidden from screen readers. */
export function CountryFlag({ country, className }: { country: CarCountryId; className?: string }) {
    return (
        <svg viewBox="0 0 24 16" aria-hidden="true" focusable="false" className={cn("h-3.5 w-auto shrink-0 rounded-[2px] ring-1 ring-border", className)}>
            {FLAGS[country]}
        </svg>
    )
}
