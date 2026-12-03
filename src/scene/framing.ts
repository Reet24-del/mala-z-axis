/** Camera and basket layout for a given viewport aspect (width / height). */

export const BASKET_PLANE_Z = 0.38

export interface CameraFraming {
  fov: number
  position: [number, number, number]
  lookAt: [number, number, number]
  /** Half-distance from the stall centre to the outer basket. */
  basketSpan: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function horizontalFov(verticalFovDeg: number, aspect: number): number {
  const v = (verticalFovDeg * Math.PI) / 180
  return 2 * Math.atan(Math.tan(v / 2) * aspect)
}

/** World-space width visible at the basket plane, ignoring a small downward pitch. */
export function coverageWidth(framing: CameraFraming, aspect: number, planeZ = BASKET_PLANE_Z): number {
  const hFov = horizontalFov(framing.fov, aspect)
  const dist = Math.abs(framing.position[2] - planeZ)
  return 2 * dist * Math.tan(hFov / 2)
}

export function cameraFraming(aspect: number): CameraFraming {
  const a = clamp(aspect, 0.36, 2.6)

  if (a < 0.85) {
    // Portrait: pack the four baskets and use a wider vFOV so they all stay on screen.
    // The stall is wider than a phone, so we frame the playable counter, not the whole street.
    // Generous cover accounts for camera pitch, basket handles, and the timing glow.
    const basketSpan = a < 0.5 ? 0.42 : a < 0.55 ? 0.48 : a < 0.7 ? 0.58 : 0.66
    const cover = 2 * basketSpan + (a < 0.5 ? 1.85 : 1.35)
    const fov = a < 0.5 ? 58 : a < 0.55 ? 54 : 50
    const hFov = horizontalFov(fov, a)
    const dist = cover / 2 / Math.tan(hFov / 2)
    const z = clamp(dist + BASKET_PLANE_Z, 3.35, 7.2)
    return {
      fov,
      position: [0, a < 0.5 ? 1.32 : 1.42, z],
      lookAt: [0, a < 0.5 ? 1.2 : 1.14, 0.25],
      basketSpan,
    }
  }

  if (a < 1.15) {
    return {
      fov: 42,
      position: [0, 1.78, 3.95],
      lookAt: [0, 1.0, 0.1],
      basketSpan: 0.74,
    }
  }

  return {
    fov: 36,
    position: [0, 1.86, 4.2],
    lookAt: [0, 1.04, 0],
    basketSpan: 0.78,
  }
}

export function basketXs(span: number): [number, number, number, number] {
  return [-span, -span / 3, span / 3, span]
}
