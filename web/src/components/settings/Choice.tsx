import { cn } from '@/lib/utils'

type ChoiceProps<T extends string> = {
  legend: string
  name: string
  value: T
  labels: Record<T, string>
  explanations: Record<T, string>
  disabled: boolean
  /** Sets the options side by side on a large screen. */
  columns?: boolean
  onChange: (value: T) => void
}

/** One of a few options, each with a line that explains it. */
export function Choice<T extends string>({
  legend,
  name,
  value,
  labels,
  explanations,
  disabled,
  columns = false,
  onChange,
}: ChoiceProps<T>) {
  const options = Object.keys(labels) as T[]
  return (
    <fieldset
      className={cn(
        'flex flex-col gap-2 rounded-lg border bg-card p-3 text-card-foreground',
        columns && 'md:grid md:grid-cols-2 md:gap-4',
      )}
    >
      <legend className="px-1 font-semibold">{legend}</legend>
      {options.map((option) => (
        <label key={option} className="flex items-start gap-2">
          <input
            type="radio"
            name={name}
            value={option}
            checked={value === option}
            disabled={disabled}
            onChange={() => onChange(option)}
            className="mt-1 size-4 accent-(--primary)"
          />
          <span className="flex flex-col">
            <span className="font-medium">{labels[option]}</span>
            <span className="text-sm text-muted-foreground">{explanations[option]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
