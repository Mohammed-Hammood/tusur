import type { PositionT } from "../types/maps-types"

const METERS_PER_DEGREE = 111_320

/** A polygon approximating the circle of `accuracy` meters around a position. */
export const accuracyCircle = ({ lat, lng, accuracy }: PositionT, points = 64): GeoJSON.Feature<GeoJSON.Polygon> => {
    const dLat = accuracy / METERS_PER_DEGREE
    // Degrees of longitude shrink toward the poles; the floor avoids dividing by zero there.
    const dLng = dLat / Math.max(Math.cos((lat * Math.PI) / 180), 0.01)
    const ring = Array.from({ length: points + 1 }, (_, i) => {
        const angle = ((i % points) / points) * 2 * Math.PI
        return [lng + dLng * Math.cos(angle), lat + dLat * Math.sin(angle)]
    })
    return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } }
}
