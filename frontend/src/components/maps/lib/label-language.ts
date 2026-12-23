import type { Map as MapLibreMap } from "maplibre-gl"

/**
 * Shows labels in the site language, falling back to the local name.
 * Only layers that print a name are changed: road shields print `ref` and must keep it.
 */
export const applyLabelLanguage = (map: MapLibreMap, language: string) => {
    for (const layer of map.getStyle().layers) {
        if (layer.type !== "symbol") continue
        const field = map.getLayoutProperty(layer.id, "text-field")
        if (!field || !JSON.stringify(field).includes("name")) continue
        map.setLayoutProperty(layer.id, "text-field", ["coalesce", ["get", `name:${language}`], ["get", "name"]])
    }
}
