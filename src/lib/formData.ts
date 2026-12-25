/** Form values as JSON. An unticked box is missing from FormData, so boxes are named to be sent as false. */
export function toJson(values: FormData, checkboxes: string[] = []): Record<string, unknown> {
  return { ...Object.fromEntries(values), ...Object.fromEntries(checkboxes.map((name) => [name, values.has(name)])) }
}
