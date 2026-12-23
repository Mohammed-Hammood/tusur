type Props = {
    className?: string;
};

/**
 * The site's logo (option 1a): a globe with a circuit trace whose node sits in an opening of the outer circle.
 * Drawn in `currentColor`, so it follows the text color (black on light, white on dark).
 * Not in use: the site shows the globe icon again. Its favicons and PNG app icons are saved in public/icons/logo-circuit-globe;
 * to switch back, use <Logo /> in the header and footer and copy those files over public/icons.
 */
export function Logo({ className }: Props) {
    return (
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden className={className}>
            <path d="M55.98 30.91 A24 24 0 1 1 47.23 13.45" strokeWidth={5} />
            <path d="M32 8 C21 18 21 46 32 56" strokeWidth={4} />
            <path d="M8 32 H30 L38 24 H45" strokeWidth={4} strokeLinejoin="round" />
            <circle cx={48} cy={24} r={4.5} fill="currentColor" stroke="none" />
        </svg>
    );
}
