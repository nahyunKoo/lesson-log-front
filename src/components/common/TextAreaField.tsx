import { fieldClassName } from './fieldStyles'

interface TextAreaFieldProps {
  label: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
}

export function TextAreaField({ label, value, placeholder, onChange }: TextAreaFieldProps) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-ui-body font-semibold">{label}</span>
      <textarea
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={1}
        className={`${fieldClassName} field-sizing-content max-h-40 resize-none px-3 py-2.5`}
      />
    </label>
  )
}
