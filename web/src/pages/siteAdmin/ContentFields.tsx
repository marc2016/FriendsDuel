import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import type { ContentField } from '@/generated/messages'
import {
  newItem,
  type Draft,
  type DraftValue,
  type ItemDraft,
} from '@/pages/siteAdmin/contentDraft'
import { CardPicture, PICTURE_NAMES } from '@/rounds/timeline/CardPicture'

const MOST_OPEN_ITEMS = 10
const MOST_ROWS = 8

export function ContentFields({
  fields,
  draft,
  fixed,
  onChange,
}: {
  fields: ContentField[]
  draft: Draft
  /** The field that must not change, because it tells this item apart from the others. */
  fixed?: string
  onChange: (draft: Draft) => void
}) {
  return fields
    .filter((field) => field.name !== fixed)
    .map((field) => {
      const change = (value: DraftValue) => onChange({ ...draft, [field.name]: value })
      const value = draft[field.name]
      if (Array.isArray(value)) {
        return <Items key={field.name} field={field} items={value} onChange={change} />
      }
      return <Field key={field.name} field={field} value={value} onChange={change} />
    })
}

function Field({
  field,
  value,
  onChange,
}: {
  field: ContentField
  value: string | boolean
  onChange: (value: string | boolean) => void
}) {
  const id = useId()
  const hintId = useId()
  const hint = [field.kind === 'LIST' && 'Eine Angabe pro Zeile', field.hint]
    .filter(Boolean)
    .join('. ')
  const input = { id, 'aria-describedby': hint ? hintId : undefined }

  if (typeof value === 'boolean') {
    return (
      <div className="flex items-center gap-3">
        <input
          {...input}
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
          className="size-6 shrink-0 accent-primary"
        />
        <Label htmlFor={id}>{field.label}</Label>
      </div>
    )
  }
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <Label htmlFor={id}>{field.optional ? `${field.label} (freiwillig)` : field.label}</Label>
      {field.kind === 'CHOICE' && (
        <NativeSelect {...input} value={value} onChange={(event) => onChange(event.target.value)}>
          {field.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </NativeSelect>
      )}
      {field.kind === 'TIMELINE_ICON' && (
        <div className="flex items-center gap-3">
          <NativeSelect {...input} value={value} onChange={(event) => onChange(event.target.value)}>
            <option value="">Bitte wählen</option>
            {PICTURE_NAMES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </NativeSelect>
          <CardPicture icon={value} className="size-10" />
        </div>
      )}
      {(field.kind === 'TEXT' || field.kind === 'LIST') && (
        <Textarea
          {...input}
          value={value}
          rows={Math.min(MOST_ROWS, Math.max(2, value.split('\n').length))}
          className="max-h-64"
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {(field.kind === 'LINE' || field.kind === 'NUMBER' || field.kind === 'DECIMAL') && (
        <Input
          {...input}
          value={value}
          autoComplete="off"
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {hint && (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

function Items({
  field,
  items,
  onChange,
}: {
  field: ContentField
  items: ItemDraft[]
  onChange: (items: ItemDraft[]) => void
}) {
  const told = field.key ?? undefined
  const openAtFirst = !told && items.length <= MOST_OPEN_ITEMS
  // Items added here are open, whatever the others are.
  const [turned, setTurned] = useState<number[]>([])
  const used = told ? items.map((item) => item.draft[told]) : []
  const free = field.fields
    .find(({ name }) => name === told)
    ?.options.filter((option) => !used.includes(option))

  function add(given?: string) {
    const item = newItem(field.fields, told ? { [told]: given } : {})
    if (!openAtFirst) setTurned([...turned, item.key])
    onChange([...items, item])
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-1.5 font-semibold">
        {field.label} ({items.length})
      </legend>
      {field.hint && <p className="text-sm text-muted-foreground">{field.hint}</p>}
      {items.map((item, index) => {
        const open = openAtFirst !== turned.includes(item.key)
        const name = nameOf(field, item, index)
        return (
          <div key={item.key} role="group" aria-label={name} className="min-w-0 border p-3">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                aria-expanded={open}
                onClick={() =>
                  setTurned(
                    turned.includes(item.key)
                      ? turned.filter((key) => key !== item.key)
                      : [...turned, item.key],
                  )
                }
                className="min-h-8 min-w-0 flex-1 text-left font-semibold break-words outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span aria-hidden="true">{open ? '− ' : '+ '}</span>
                {name}
              </button>
              {(!told || item.before === undefined) && (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  aria-label={`${name} entfernen`}
                  onClick={() => onChange(items.filter((other) => other !== item))}
                >
                  Entfernen
                </Button>
              )}
            </div>
            {open && (
              <div className="mt-3 flex flex-col gap-3">
                <ContentFields
                  fields={field.fields}
                  draft={item.draft}
                  fixed={told}
                  onChange={(draft) =>
                    onChange(items.map((other) => (other === item ? { ...item, draft } : other)))
                  }
                />
              </div>
            )}
          </div>
        )
      })}
      {free ? (
        free.length > 0 && (
          <div role="group" aria-label={`${field.label} ergänzen`} className="flex flex-wrap gap-2">
            {free.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant="secondary"
                onClick={() => add(option)}
              >
                + {option}
              </Button>
            ))}
          </div>
        )
      ) : (
        <Button type="button" variant="secondary" className="self-start" onClick={() => add()}>
          {field.label} ergänzen
        </Button>
      )}
    </fieldset>
  )
}

function nameOf(field: ContentField, item: ItemDraft, index: number) {
  if (field.key) {
    const inner = Object.values(item.draft).find(Array.isArray)
    const name = `${field.label} ${String(item.draft[field.key])}`
    return inner ? `${name} (${inner.length})` : name
  }
  const text = item.draft[field.fields[0].name]
  return `${field.label} ${index + 1}${text ? `: ${String(text)}` : ''}`
}
