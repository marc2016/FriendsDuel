import type { ContentField } from '@/generated/messages'

/** An item of groups while it is edited. Its key only tells the items apart on the screen. */
export type ItemDraft = {
  key: number
  id?: string
  /** What it looked like before, missing for an added item. */
  before?: string
  draft: Draft
}

export type DraftValue = string | boolean | ItemDraft[]

/** The values as the fields hold them: numbers as typed, lists with one text per line. */
export type Draft = Record<string, DraftValue>

type Content = Record<string, unknown>

let lastKey = 0

export function draftOf(fields: ContentField[], content: Content): Draft {
  return Object.fromEntries(
    fields.map((field) => [field.name, draftValueOf(field, content[field.name])]),
  )
}

function draftValueOf(field: ContentField, value: unknown): DraftValue {
  switch (field.kind) {
    case 'SWITCH':
      return value === true
    case 'LIST':
      return Array.isArray(value) ? value.join('\n') : ''
    case 'GROUPS':
      return Array.isArray(value)
        ? value.map((item: Content) => itemOf(field.fields, item, true))
        : []
    case 'DECIMAL':
      return typeof value === 'number' ? String(value).replace('.', ',') : ''
    case 'CHOICE':
      return typeof value === 'string' ? value : (field.options[0] ?? '')
    default:
      return typeof value === 'string' || typeof value === 'number' ? String(value) : ''
  }
}

function itemOf(fields: ContentField[], content: Content, stored: boolean): ItemDraft {
  lastKey += 1
  const item: ItemDraft = {
    key: lastKey,
    id: typeof content.id === 'string' ? content.id : undefined,
    draft: draftOf(fields, content),
  }
  return stored ? { ...item, before: JSON.stringify(contentOfItem(fields, item)) } : item
}

export function newItem(fields: ContentField[], given: Content = {}): ItemDraft {
  return itemOf(fields, given, false)
}

export function contentOf(fields: ContentField[], draft: Draft): Content {
  return Object.fromEntries(
    fields.map((field) => [field.name, contentValueOf(field, draft[field.name])]),
  )
}

function contentValueOf(field: ContentField, value: DraftValue): unknown {
  if (Array.isArray(value)) {
    const items = value.map((item) => ({ item, content: contentOfItem(field.fields, item) }))
    // With a key the server keeps the items that are not sent.
    return items
      .filter(({ item, content }) => !field.key || item.before !== JSON.stringify(content))
      .map(({ content }) => content)
  }
  if (typeof value === 'boolean') return value
  switch (field.kind) {
    case 'LIST':
      return value.split('\n').filter((line) => line.trim() !== '')
    case 'NUMBER':
    case 'DECIMAL':
      return numberOf(value)
    default:
      return value
  }
}

function contentOfItem(fields: ContentField[], { id, draft }: ItemDraft): Content {
  return { ...(id === undefined ? {} : { id }), ...contentOf(fields, draft) }
}

// What is no number is sent as typed, and the server says so.
function numberOf(typed: string): number | string | null {
  const text = typed.trim().replace(',', '.')
  if (text === '') return null
  const number = Number(text)
  return Number.isFinite(number) ? number : typed
}
