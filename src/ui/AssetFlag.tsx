import { useState } from 'react'
import type { AssetCatalog } from '../assets/manifest'

export function AssetFlag({ catalog, compact = false }: { catalog: AssetCatalog; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  if (!catalog.ready || !catalog.usingPlaceholders) return null

  const detail = (
    <p>
      {catalog.missing.length === 1
        ? 'One stand-in mesh is still in use. '
        : `${catalog.missing.length} stand-in meshes are still in use. `}
      Drop Meshy GLBs into <code>public/models/</code>
      {catalog.missing.length ? `. Still missing: ${catalog.missing.join(', ')}` : '.'}
    </p>
  )

  return (
    <aside className={`asset-flag ${compact ? 'is-play' : 'is-menu'} ${open ? 'is-open' : ''}`} data-testid="asset-flag">
      <button
        type="button"
        className="asset-chip"
        aria-expanded={open}
        aria-label={open ? 'Hide placeholder asset details' : 'Placeholder assets in use'}
        onClick={() => setOpen((value) => !value)}
      >
        Stand-ins
      </button>
      {open ? (
        <div className="asset-detail" title={catalog.missing.join(', ')}>
          <strong>Placeholder assets</strong>
          {detail}
        </div>
      ) : null}
    </aside>
  )
}
