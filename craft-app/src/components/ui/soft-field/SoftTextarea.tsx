import { useId, useImperativeHandle, useRef } from 'react'

import { ScrollArea } from '@/components/ui/scroll-area'
import { cn } from '@/lib/utils'

import { FIELD_TEXT, FieldAction, FieldLabel, FieldRow } from './soft-field-parts'
import type { SoftTextareaProps } from './soft-field.types'
import { useFieldValue } from './use-field-value'

/**
 * The many-line soft field. Its height is fixed at `rows` lines: the textarea grows inside a
 * scroll area, so long text scrolls under the app's own scrollbar.
 */
export function SoftTextarea({
  label,
  icon,
  raised = false,
  clearable = true,
  rows = 5,
  value: valueProp,
  defaultValue,
  onValueChange,
  onChange,
  placeholder = label,
  id: idProp,
  ref,
  style,
  className,
  ...props
}: SoftTextareaProps) {
  const generatedId = useId()
  const id = idProp ?? generatedId
  const field = useRef<HTMLTextAreaElement>(null)
  useImperativeHandle(ref, () => field.current as HTMLTextAreaElement)
  const [value, setValue] = useFieldValue({ value: valueProp, defaultValue, onValueChange })
  // one line of FIELD_TEXT is 1.25rem tall
  const height = `${rows * 1.25}rem`

  const handleAction = () => {
    if (value) setValue('')
    field.current?.focus()
  }

  return (
    <FieldRow data-slot="soft-textarea" className={cn('items-start py-2', className)}>
      <FieldLabel htmlFor={id} label={label} icon={icon} raised={raised} />
      {/* my-2 lines the first line of text up with the icon; Radix wraps the content in a
          table, which would let a long line push the textarea wider than the row */}
      <ScrollArea
        type="auto"
        style={{ height }}
        className="my-2 min-w-0 flex-1 [&_[data-slot=scroll-area-viewport]>div]:block!"
      >
        <textarea
          {...props}
          ref={field}
          id={id}
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            onChange?.(event)
            setValue(event.target.value)
          }}
          style={{ minHeight: height, ...style }}
          className={cn(
            FIELD_TEXT,
            'field-sizing-content block w-full resize-none pr-3 wrap-break-word',
            !icon && 'pl-3',
          )}
        />
      </ScrollArea>
      {clearable && !props.disabled && !props.readOnly && (
        <FieldAction label={label} filled={value !== ''} onClick={handleAction} />
      )}
    </FieldRow>
  )
}
