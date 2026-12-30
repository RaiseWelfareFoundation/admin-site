import { useState } from 'react'
import { useParams } from 'react-router'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { ImageUpload } from '@components/ImageUpload'
import { ProjectForm } from '@components/ProjectForm'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Button, PageTitle, Panel, TextArea, TextField, TextLink } from '@components/ui'
import { api, fileUrl } from '@libraries/api'
import { date, today } from '@libraries/format'
import type { Data, ProjectDetails, ProjectNews } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function NewsForm({ news, onSubmit, onCancel }: { news?: ProjectNews; onSubmit: (values: FormData) => Promise<void>; onCancel?: () => void }) {
  return (
    <Form resets={!news} submitLabel={news ? 'সংরক্ষণ করুন' : 'আপডেট যোগ করুন'} onSubmit={onSubmit} onCancel={onCancel}>
      <TextField label="শিরোনাম" name="title" maxLength={200} defaultValue={news?.title} />
      <TextArea label="বিবরণ" name="body" maxLength={5000} defaultValue={news?.body ?? ''} />
      <TextField label="প্রকাশের তারিখ" name="published_on" type="date" defaultValue={news?.published_on ?? today()} />
    </Form>
  )
}

function News({ project, mayEdit, onSaved }: { project: ProjectDetails; mayEdit: boolean; onSaved: () => void }) {
  const [editing, setEditing] = useState<number | null>(null)
  return (
    <Panel title="অগ্রগতির আপডেট">
      {project.updates.length === 0 && <p className="text-muted">এখনো কোনো আপডেট নেই।</p>}
      {project.updates.map((news) =>
        editing === news.id ? (
          <NewsForm key={news.id} news={news} onCancel={() => setEditing(null)} onSubmit={async (values) => { await api.patch(`/admin/project-updates/${news.id}`, Object.fromEntries(values)); setEditing(null); onSaved() }} />
        ) : (
          <article key={news.id} className="border-b border-line pb-3">
            <div className="text-sm text-muted">{date(news.published_on)}{news.published_on > today() && ' · এখনো প্রকাশ হয়নি'}</div>
            <h3 className="text-lg">{news.title}</h3>
            {news.body && <p className="text-base whitespace-pre-line">{news.body}</p>}
            {mayEdit && <Button size="small" variant="chip" className="mt-2" onClick={() => setEditing(news.id)}>সম্পাদনা</Button>}
          </article>
        ),
      )}
      {mayEdit && <NewsForm onSubmit={async (values) => { await api.post(`/admin/projects/${project.id}/updates`, Object.fromEntries(values)); onSaved() }} />}
    </Panel>
  )
}

export function ProjectPage({ mayEdit }: { mayEdit: boolean }) {
  const { id = '' } = useParams()
  const { state, reload } = useApi<Data<ProjectDetails>>(`/admin/projects/${encodeURIComponent(id)}`)
  const saved = () => { toast.success('সংরক্ষণ হয়েছে।'); reload() }

  return (
    <Async state={state} skeleton={<PanelSkeleton />}>
      {({ data: project }) => (
        <>
          <PageTitle title={project.title} text={project.kind === 'fund' ? 'তহবিল' : 'প্রকল্প'}><TextLink to="/projects">← সব প্রকল্প</TextLink></PageTitle>
          {mayEdit && <Panel title="তথ্য"><ProjectForm project={project} onSave={async (values) => { await api.patch(`/admin/projects/${project.id}`, values); saved() }} /></Panel>}
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <Panel title="কভার ছবি">
              {project.cover_file_id ? <img src={fileUrl(project.cover_file_id)} alt="বর্তমান কভার" className="max-h-72 rounded-xl object-contain" /> : <p className="text-muted">এখনো ছবি নেই।</p>}
              {mayEdit && <ImageUpload path={`/admin/projects/${project.id}/cover`} label="নতুন কভার" onSaved={saved} />}
            </Panel>
            <News project={project} mayEdit={mayEdit} onSaved={saved} />
          </div>
        </>
      )}
    </Async>
  )
}
