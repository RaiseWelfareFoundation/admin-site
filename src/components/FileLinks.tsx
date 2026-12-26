import { fileUrl } from '@libraries/api'
import { bn } from '@libraries/format'

export function FileLinks({ ids, label }: { ids: number[]; label: string }) {
  return (
    <span className="flex flex-wrap gap-x-3">
      {ids.map((id, index) => <a key={id} href={fileUrl(id)} target="_blank" rel="noreferrer" className="text-sm text-brand underline">{label} {bn(index + 1)}</a>)}
    </span>
  )
}
