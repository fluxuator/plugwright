import cn from 'clsx'
import { ComponentChildren, Ref } from 'preact'

import styles from './controls.module.scss'

interface ToggleProps {
  label: string
  checked: boolean
  onChange: (value: boolean) => void
  inputRef?: Ref<HTMLInputElement>
}

/** Compact on/off switch. The label is announced to assistive technology. */
export function Toggle({ label, checked, onChange, inputRef }: ToggleProps) {
  return (
    <label className={styles['switch']}>
      <input
        ref={inputRef}
        type="checkbox"
        aria-label={label}
        checked={checked}
        onChange={(event) => onChange(event.currentTarget.checked)}
      />
      <span className={styles['switch-track']} />
    </label>
  )
}

interface PrefItemProps {
  title: ComponentChildren
  hint: string
  control: ComponentChildren
}

/** One preference row: title and hint on the left, the control on the right. */
export function PrefItem({ title, hint, control }: PrefItemProps) {
  return (
    <div className="pref-item">
      <div>
        <div className="pref-title">{title}</div>
        <p className="pref-hint">{hint}</p>
      </div>
      {control}
    </div>
  )
}

export interface SelectOption<T extends string | number | null> {
  value: T
  label: string
}

interface SelectFieldProps<T extends string | number | null> {
  label: string
  options: SelectOption<T>[]
  value: T
  disabled?: boolean
  wide?: boolean
  onChange: (value: T) => void
}

/** Rounded select with the chevron from theme CSS. The value is matched as text, since option values are strings. */
export function SelectField<T extends string | number | null>({
  label,
  options,
  value,
  disabled = false,
  wide = false,
  onChange,
}: SelectFieldProps<T>) {
  return (
    <span className={styles['select-wrap']}>
      <select
        className={cn(styles['appearance-select'], wide && styles['select-wide'])}
        aria-label={label}
        value={String(value)}
        disabled={disabled}
        onChange={(event) => {
          const picked = options.find((option) => String(option.value) === event.currentTarget.value)

          if (picked) {
            onChange(picked.value)
          }
        }}
      >
        {options.map((option) => (
          <option key={String(option.value)} value={String(option.value)}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  )
}
