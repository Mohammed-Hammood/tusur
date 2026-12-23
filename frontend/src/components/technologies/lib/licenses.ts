import type { LicenseFamily } from "../types";

/** The families of the license filter, in the order of its select. */
export const LICENSE_FAMILIES: readonly LicenseFamily[] = ["mit", "apache", "bsd", "gpl", "lgpl", "agpl", "mpl", "epl", "source_available", "other"];

/** SPDX id prefixes of each family (checked in this order: LGPL and AGPL before GPL). */
const PREFIXES: readonly [LicenseFamily, readonly string[]][] = [
  ["mit", ["MIT"]],
  ["apache", ["Apache-"]],
  ["bsd", ["BSD-", "0BSD"]],
  ["lgpl", ["LGPL-"]],
  ["agpl", ["AGPL-"]],
  ["gpl", ["GPL-"]],
  ["mpl", ["MPL-"]],
  ["epl", ["EPL-"]],
  ["source_available", ["BUSL-", "SSPL-", "Elastic-", "RSAL"]],
];

const familyOf = (id: string): LicenseFamily =>
  PREFIXES.find(([, prefixes]) => prefixes.some((prefix) => id.startsWith(prefix)))?.[0] ?? "other";

/**
 * The families of an SPDX expression, in its order: "MIT OR Apache-2.0" is both MIT and Apache.
 * Exceptions ("WITH LLVM-exception") do not change the family.
 */
export function licenseFamiliesOf(license: string | undefined): LicenseFamily[] {
  if (!license) return [];
  const ids = license.split(/\s+(?:OR|AND)\s+/).map((part) => part.replace(/\s+WITH\s+.*/, "").replace(/[()]/g, "").trim());
  return [...new Set(ids.filter(Boolean).map(familyOf))];
}
