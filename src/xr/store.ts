import { createXRStore } from '@react-three/xr'

export const xrStore = createXRStore({ emulate: false })

export async function detectImmersiveVr(): Promise<boolean> {
  if (typeof navigator === 'undefined') return false
  const xr = navigator.xr
  if (!xr || typeof xr.isSessionSupported !== 'function') return false
  try {
    return await xr.isSessionSupported('immersive-vr')
  } catch {
    return false
  }
}

export async function enterVr(): Promise<void> {
  await xrStore.enterVR()
}
