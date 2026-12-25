/** Form values as JSON. An unticked box is missing from FormData, so boxes are named to be sent as false. */
export function toJson(values: FormData, checkboxes: string[] = []): Record<string, unknown> {
  return { ...Object.fromEntries(values), ...Object.fromEntries(checkboxes.map((name) => [name, values.has(name)])) }
}

/** An optional file field left empty would arrive as a file of zero bytes. */
export function withoutEmptyFiles(values: FormData): FormData {
  for (const name of new Set(values.keys())) {
    const kept = values.getAll(name).filter((value) => !(value instanceof File && value.size === 0))
    values.delete(name)
    for (const value of kept) values.append(name, value)
  }
  return values
}

/** Filter values for the address bar, without the empty ones. */
export function toQuery(values: FormData): Record<string, string> {
  return Object.fromEntries([...values].flatMap(([name, value]) => (typeof value === 'string' && value ? [[name, value]] : [])))
}
