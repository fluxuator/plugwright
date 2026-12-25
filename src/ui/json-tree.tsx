import { Icon } from './icon.tsx'

import styles from './json-tree.module.scss'

const MAX_OPEN_DEPTH = 2

interface JsonTreeProps {
  value: unknown
  label?: string
  depth?: number
}

/**
 * Expandable, syntax-coloured JSON tree. Values render as text, so decoded data is never parsed as markup. The
 * disclosure marker is the shared chevron, not the browser's native triangle.
 */
export const JsonTree = ({ value, label, depth = 0 }: JsonTreeProps) => {
  if (value !== null && typeof value === 'object') {
    const entries: [string, unknown][] = Array.isArray(value)
      ? value.map((item, index): [string, unknown] => [String(index), item])
      : Object.entries(value)

    return (
      <details className={styles.node} open={depth < MAX_OPEN_DEPTH}>
        <summary>
          <Icon name="chevronRight" className={styles.chevron} />
          {label !== undefined && <span className={styles.key}>{`${label}: `}</span>}
          <span className={styles.muted}>{Array.isArray(value) ? `[${entries.length}]` : `{${entries.length}}`}</span>
        </summary>
        {entries.map(([key, child]) => (
          <JsonTree key={key} value={child} label={key} depth={depth + 1} />
        ))}
      </details>
    )
  }

  return (
    <div className={styles.leaf}>
      {label !== undefined && <span className={styles.key}>{`${label}: `}</span>}
      <JsonLeafValue value={value} />
    </div>
  )
}

/** One primitive value in the tree's colours. Reusable wherever a value is shown on its own. */
interface JsonLeafValueProps {
  value: unknown
}

export const JsonLeafValue = ({ value }: JsonLeafValueProps) => (
  <span className={styles[valueKind(value)]}>{formatLeaf(value)}</span>
)

const valueKind = (value: unknown): 'null' | 'string' | 'number' | 'boolean' | 'other' => {
  if (value === null) {
    return 'null'
  }
  if (typeof value === 'string') {
    return 'string'
  }
  if (typeof value === 'number') {
    return 'number'
  }
  if (typeof value === 'boolean') {
    return 'boolean'
  }

  return 'other'
}

const formatLeaf = (value: unknown): string => (typeof value === 'string' ? JSON.stringify(value) : String(value))
