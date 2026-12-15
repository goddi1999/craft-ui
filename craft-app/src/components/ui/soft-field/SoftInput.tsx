import { useId, useImperativeHandle, useRef } from 'react'

import { cn } from '@/lib/utils'

import { FIELD_TEXT, FieldAction, FieldLabel, FieldRow } from './soft-field-parts'
import type { SoftInputProps } from './soft-field.types'
import { useFieldValue } from './use-field-value'

/** A soft grey one-line field. Use it alone, or stack it with others in a `SoftFieldGroup`. */
export function SoftInput({
  label,
  icon,
  raised = false,
  clearable = true,
  value: valueProp,
  defaultValue,
  onValueChange,
  onChange,
  placeholder = label,
  id: idProp,
  ref,
  className,
  ...props
}: SoftInputProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const field = useRef<HTMLInputElement>(null)
  useImperativeHandle(ref, () => field.current as HTMLInputElement)
  const [value, setValue] = useFieldValue({ value: valueProp, defaultValue, onValueChange })

  const handleAction = () => {
    if (value) setValue('')
    field.current?.focus()
  }

  return (
    <FieldRow data-slot="soft-input" className={cn('h-13 items-center', className)}>
      <FieldLabel htmlFor={id} label={label} icon={icon} raised={raised} />
      <input
        {...props}
        ref={field}
        id={id}
        placeholder={placeholder}
        value={value}
        onChange={(event) => {
          onChange?.(event)
          setValue(event.target.value)
        }}
        className={cn(FIELD_TEXT, 'h-full min-w-0 flex-1', !icon && 'pl-3', !clearable && 'pr-3')}
      />
      {clearable && !props.disabled && !props.readOnly && (
        <FieldAction label={label} filled={value !== ''} onClick={handleAction} />
      )}
    </FieldRow>
  )
}
