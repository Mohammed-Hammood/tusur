import { technologyById } from "./technologies-data"
import { WORKS_WITH } from "./works-with"
import type { LearningStage } from "../types"

/** The choices made on one map: step id → the chosen technology of that "pick one" step. */
export type MapPicks = Readonly<Record<string, string>>

/** The choices of every map, by field. */
export type LearningPaths = { picks: Record<string, Record<string, string>> }

/**
 * True when the item goes with the choices of the steps this step depends on (and, in a "pick one" step, its own choice). An item's WORKS_WITH list only counts
 * for a step it shares ids with (a list of languages does not narrow a step that depends on a framework).
 */
export function fitsPicks(id: string, stage: LearningStage, stages: readonly LearningStage[], picks: MapPicks): boolean {
  const worksWith = WORKS_WITH[id]
  if (!worksWith) return true
  // a "pick one" step's own choice narrows its extras too (Node.js and Bun go with TypeScript, not with Go)
  const dependencies = stage.kind === "one" ? [...(stage.dependsOn ?? []), stage.id] : (stage.dependsOn ?? [])
  for (const dependency of dependencies) {
    const pick = picks[dependency]
    const parent = stages.find((item) => item.id === dependency)
    if (!pick || !parent || !parent.items.some((item) => worksWith.includes(item))) continue
    if (!worksWith.includes(pick)) return false
  }
  return true
}

export type StageView = {
  /** The items that go with the choices so far. */
  items: string[]
  alternatives: string[]
  /** Items and alternatives that belong to other choices. */
  hidden: string[]
}

/** What a step shows for the choices so far. */
export function stageView(stage: LearningStage, stages: readonly LearningStage[], picks: MapPicks): StageView {
  const fits = (id: string) => fitsPicks(id, stage, stages, picks)
  const all = [...stage.items, ...(stage.alternatives ?? [])]
  return {
    items: stage.items.filter(fits),
    alternatives: (stage.alternatives ?? []).filter(fits),
    hidden: all.filter((id) => !fits(id)),
  }
}

/**
 * The choices that still hold, step by step: a choice that no longer goes with an earlier one (Django after
 * switching to Go) is dropped, and so are choices of steps that are not "pick one" steps of this map.
 */
export function effectivePicks(stages: readonly LearningStage[], picks: MapPicks): Record<string, string> {
  const result: Record<string, string> = {}
  for (const stage of stages) {
    const pick = picks[stage.id]
    if (stage.kind === "one" && pick && stage.items.includes(pick) && fitsPicks(pick, stage, stages, result)) result[stage.id] = pick
  }
  return result
}

/** The choices written in a page address (?language=python&framework=django), kept only when they are valid. */
export function picksFromSearch(stages: readonly LearningStage[], search: string): Record<string, string> {
  const params = new URLSearchParams(search)
  const raw: Record<string, string> = {}
  for (const stage of stages) {
    const value = params.get(stage.id)
    if (value) raw[stage.id] = value
  }
  return effectivePicks(stages, raw)
}

/** The choices as a query string ("?language=python&framework=django"), in the order of the steps; "" with none. */
export function picksToSearch(stages: readonly LearningStage[], picks: MapPicks): string {
  const params = new URLSearchParams()
  for (const [id, value] of Object.entries(effectivePicks(stages, picks))) params.set(id, value)
  const text = params.toString()
  return text ? `?${text}` : ""
}

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value)

/** Turns anything read back from the device into choices of known technologies. */
export function repairLearningPaths(raw: unknown): LearningPaths {
  const picks: Record<string, Record<string, string>> = {}
  const saved = isRecord(raw) && isRecord(raw.picks) ? raw.picks : {}
  for (const [field, choices] of Object.entries(saved)) {
    if (!isRecord(choices)) continue
    const valid = Object.entries(choices).filter((entry): entry is [string, string] => typeof entry[1] === "string" && technologyById(entry[1]) !== undefined)
    if (valid.length > 0) picks[field] = Object.fromEntries(valid)
  }
  return { picks }
}
