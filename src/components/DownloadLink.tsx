import type { ReactNode } from 'react'
import { downloadUrl } from '@libraries/api'

export function DownloadLink({ path, children }: { path: string; children: ReactNode }) {
  return <a href={downloadUrl(path)} className="rounded-full border border-brand bg-white px-4 py-1.5 text-center text-sm font-semibold text-brand hover:bg-rose-soft print:hidden">{children}</a>
}
