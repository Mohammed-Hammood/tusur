/**
 * What every provider call shares. The providers' policies ask for a real User-Agent that names the site
 * (Nominatim refuses calls without one).
 */
export const PROVIDER_USER_AGENT = "WorldOfTechnology-Maps/1.0 (+https://worldoftechnology.net)"
export const PROVIDER_TIMEOUT_MS = 8_000

export const providerHeaders = { "User-Agent": PROVIDER_USER_AGENT, Accept: "application/json" } as const

/** Thrown when a provider can't be reached or answers with an error: the route answers 502. */
export class ProviderError extends Error {}
