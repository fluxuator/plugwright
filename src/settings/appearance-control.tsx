import { Theme } from '../lib/appearance'

const APPEARANCE: { value: Theme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

/** Appearance as a segmented radio group. Presentation and change notification only. */
export function AppearanceControl({
  current,
  onChange,
}: {
  current: Theme
  onChange: (theme: Theme) => void
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label="Appearance">
      {APPEARANCE.map((option) => (
        <label key={option.value} className="segment">
          <input
            type="radio"
            name="appearance"
            value={option.value}
            checked={current === option.value}
            onChange={() => onChange(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  )
}

export interface SegmentedOption<T extends string> {
  value: T
  label: string
}

/** Generic segmented radio group for settings cards. */
export function Segmented<T extends string>({
  label,
  name,
  value,
  options,
  onChange,
}: {
  label: string
  name: string
  value: T
  options: SegmentedOption<T>[]
  onChange: (value: T) => void
}) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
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
