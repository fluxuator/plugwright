import { Theme } from '#lib/appearance.ts'

import styles from './controls.module.scss'

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

interface SegmentedProps<T extends string> {
  label: string
  name: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
}

/** Generic segmented radio group for settings cards. */
export function Segmented<T extends string>({ label, name, value, options, onChange }: SegmentedProps<T>) {
  return (
    <div className={styles['segmented']} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <label key={option.value} className="segment">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  )
}

const APPEARANCE: SegmentedOption<Theme>[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

interface AppearanceControlProps {
  current: Theme
  onChange: (theme: Theme) => void
}

/** Appearance as a segmented radio group. Presentation and change notification only. */
export function AppearanceControl({ current, onChange }: AppearanceControlProps) {
  return <Segmented label="Appearance" name="appearance" value={current} options={APPEARANCE} onChange={onChange} />
}
