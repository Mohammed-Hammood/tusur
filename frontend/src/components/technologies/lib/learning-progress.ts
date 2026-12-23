import { technologyById } from "./technologies-data"

export type LearningProgress = { learned: string[] }

/** Turns anything read back from the device into the ids of known technologies, once each. */
export function repairLearningProgress(raw: unknown): LearningProgress {
  const learned = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>).learned : undefined
  if (!Array.isArray(learned)) return { learned: [] }
  const ids = learned.filter((id): id is string => typeof id === "string" && technologyById(id) !== undefined)
  return { learned: [...new Set(ids)] }
}
