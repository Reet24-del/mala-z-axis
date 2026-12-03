import { useEffect, useState } from 'react'
import { ASSET_SPECS, EMPTY_CATALOG, modelUrl, type AssetCatalog } from './manifest'

async function probe(url: string): Promise<boolean> {
  try {
    const response = await fetch(url, { method: 'GET' })
    if (!response.ok) return false
    const type = (response.headers.get('content-type') ?? '').toLowerCase()
    if (type.includes('text/html') || type.includes('application/json')) return false
    const bytes = new Uint8Array(await response.arrayBuffer())
    if (bytes.byteLength < 4) return false
    const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
    return magic === 'glTF'
  } catch {
    return false
  }
}

export function useAssetCatalog(): AssetCatalog {
  const [catalog, setCatalog] = useState<AssetCatalog>(EMPTY_CATALOG)

  useEffect(() => {
    let cancelled = false
    void Promise.all(
      ASSET_SPECS.map(async (spec) => [spec.id, await probe(modelUrl(spec.file))] as const),
    ).then((entries) => {
      if (cancelled) return
      const present = Object.fromEntries(entries)
      const missing = ASSET_SPECS.filter((spec) => !present[spec.id]).map((spec) => spec.file)
      setCatalog({
        ready: true,
        present,
        missing,
        usingPlaceholders: missing.length > 0,
      })
    })
    return () => {
      cancelled = true
    }
  }, [])

  return catalog
}
