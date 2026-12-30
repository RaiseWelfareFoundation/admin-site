import { useState } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, Checkbox, PageTitle, Pagination, Panel, SelectField, TextField } from '@components/ui'
import { api, asApiError, galleryPhotoUrl } from '@libraries/api'
import { toJson } from '@libraries/formData'
import type { Data, GalleryItem, Options, Page } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function CommonFields({ item, projects }: { item?: GalleryItem; projects: Options['projects'] }) {
  return (
    <>
      <SelectField label="প্রকল্প" name="project_id" defaultValue={item?.project_id ?? ''}>
        <option value="">সাধারণ (প্রকল্প নির্ধারিত নয়)</option>
        {projects.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
      </SelectField>
      <TextField label="ক্যাপশন" name="caption" required={false} maxLength={200} defaultValue={item?.caption ?? ''} />
      <TextField label="তারিখ" name="taken_on" type="date" required={false} defaultValue={item?.taken_on ?? ''} />
    </>
  )
}

function Item({ item, projects, onSaved }: { item: GalleryItem; projects: Options['projects']; onSaved: () => void }) {
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(values: Record<string, unknown>) {
    await api.patch(`/admin/gallery/${item.id}`, values)
    setIsEditing(false)
    toast.success('সংরক্ষণ হয়েছে।')
    onSaved()
  }

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-line p-3">
      {item.kind === 'photo' ? <img src={galleryPhotoUrl(item.id)} alt={item.caption ?? ''} loading="lazy" className="aspect-4/3 rounded-lg object-cover" /> : <div className="flex aspect-4/3 flex-col items-center justify-center rounded-lg bg-brand text-white">▶ ইউটিউব<span className="text-sm">{item.youtube_id}</span></div>}
      {isEditing ? (
        <Form submitLabel="সংরক্ষণ" onCancel={() => setIsEditing(false)} onSubmit={(values) => save(toJson(values, ['is_featured']))}>
          <CommonFields item={item} projects={projects} />
          <TextField label="ক্রম (ছোট সংখ্যা আগে)" name="sort_order" type="number" min={0} max={1000} defaultValue={item.sort_order} />
          <Checkbox label="ওপরের স্লাইডারে দেখান" name="is_featured" defaultChecked={item.is_featured} />
        </Form>
      ) : (
        <>
          <div><div className="font-semibold">{item.caption ?? '—'}</div><div className="text-sm text-muted">{item.project_title ?? 'সাধারণ'}</div></div>
          <div className="flex flex-wrap gap-1"><Badge tone={item.is_public ? 'good' : 'plain'}>{item.is_public ? 'দেখানো হচ্ছে' : 'গোপন'}</Badge>{item.is_featured && <Badge tone="wait">স্লাইডারে</Badge>}</div>
          {error && <p role="alert" className="text-sm text-brand">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button size="small" variant="chip" onClick={() => setIsEditing(true)}>সম্পাদনা</Button>
            <Button size="small" variant="chip" onClick={() => void save({ is_public: !item.is_public }).catch((caught: unknown) => setError(asApiError(caught).message))}>{item.is_public ? 'গোপন করুন' : 'দেখান'}</Button>
          </div>
        </>
      )}
    </li>
  )
}

function Content({ projects }: { projects: Options['projects'] }) {
  const [page, setPage] = useState(1)
  const { state, reload } = useApi<Page<GalleryItem>>(`/admin/gallery?page=${page}`)

  async function add(kind: GalleryItem['kind'], values: FormData) {
    values.set('kind', kind)
    await api.post('/admin/gallery', values)
    toast.success(kind === 'photo' ? 'ছবি যোগ হয়েছে।' : 'ভিডিও যোগ হয়েছে।')
    reload()
  }

  return (
    <>
      <div className="grid items-start gap-6 xl:grid-cols-2">
        <Panel title="ছবি যোগ করুন">
          <Form resets submitLabel="ছবি যোগ করুন" onSubmit={(values) => add('photo', values)}>
            <TextField label="ছবি (JPG, PNG বা WebP, সর্বোচ্চ ৫ MB)" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
            <CommonFields projects={projects} />
            <Checkbox label="ওপরের স্লাইডারে দেখান" name="is_featured" />
          </Form>
        </Panel>
        <Panel title="ইউটিউব ভিডিও যোগ করুন">
          <Form resets submitLabel="ভিডিও যোগ করুন" onSubmit={(values) => add('video', values)}>
            <TextField label="ইউটিউব লিংক" name="youtube" placeholder="https://youtu.be/…" />
            <CommonFields projects={projects} />
          </Form>
        </Panel>
      </div>
      <Panel title="সব ছবি ও ভিডিও">
        <Async state={state}>
          {({ data, meta }) => (
            <>
              {data.length === 0 && <p className="text-muted">এখনো কিছু যোগ করা হয়নি।</p>}
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">{data.map((item) => <Item key={item.id} item={item} projects={projects} onSaved={reload} />)}</ul>
              <Pagination page={meta.current_page} lastPage={meta.last_page} onChange={setPage} />
            </>
          )}
        </Async>
      </Panel>
    </>
  )
}

export function GalleryPage() {
  const { state } = useApi<Data<Options>>('/admin/options')
  return (
    <>
      <PageTitle title="গ্যালারি" text="ছবি ও ইউটিউব ভিডিও যোগ করুন। সরাতে চাইলে গোপন করুন: রেকর্ড থেকে যায়, সাইটে দেখা যায় না" />
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <Content projects={data.projects} />}</Async>
    </>
  )
}
