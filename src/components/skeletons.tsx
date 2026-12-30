import { Bar, Panel, SkeletonRows } from '@components/ui'

/** For a page whose panels come with the answer. No figures or statuses: they could be taken for real ones. */
export function PanelSkeleton() {
  return <Panel><SkeletonRows /></Panel>
}

export function StatsSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((box) => <div key={box} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5"><Bar className="h-3.5 w-1/2" /><Bar className="h-7 w-2/3" /></div>)}
      </div>
      <PanelSkeleton />
    </div>
  )
}
