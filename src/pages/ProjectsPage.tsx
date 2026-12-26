import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { ProjectForm } from '@components/ProjectForm'
import { Async, Badge, Button, PageTitle, Panel, Table, TextLink } from '@components/ui'
import { api } from '@libraries/api'
import { money, STATUS_LABEL } from '@libraries/format'
import type { Data, Project } from '@libraries/types'
import { useApi } from '@libraries/useApi'

export function ProjectsPage({ mayEdit }: { mayEdit: boolean }) {
  const navigate = useNavigate()
  const [isAdding, setIsAdding] = useState(false)
  const { state } = useApi<Data<Project[]>>('/admin/projects')

  async function create(values: Record<string, unknown>) {
    const { data } = await api.post<Data<Project>>('/admin/projects', values)
    await navigate(`/projects/${data.id}`)
    toast.success(`${data.title}: ${data.kind === 'fund' ? 'তহবিল' : 'প্রকল্প'} তৈরি হয়েছে।`)
  }

  return (
    <>
      <PageTitle title="প্রকল্প ও তহবিল" text="সব প্রকল্প ও তহবিলের বাজেট, আয়, পরিচালনা ধার্য ও ব্যয়যোগ্য অঙ্ক">
        {mayEdit && <Button onClick={() => setIsAdding(!isAdding)}>{isAdding ? 'বন্ধ করুন' : '+ নতুন প্রকল্প বা তহবিল'}</Button>}
      </PageTitle>
      {isAdding && <Panel title="নতুন প্রকল্প বা তহবিল"><ProjectForm onSave={create} /></Panel>}
      <Panel>
        <Async state={state}>
          {({ data }) => (
            <Table head={['নাম', 'অবস্থা', 'বাজেট', 'আয়', 'পরিচালনা ১৫%', 'ব্যয়', 'ব্যয়যোগ্য', 'ওয়েবসাইট']} empty={data.length === 0}>
              {data.map((project) => (
                <tr key={project.id}>
                  <td><TextLink to={`/projects/${project.id}`}>{project.title}</TextLink><div className="flex flex-wrap gap-1">{project.kind === 'fund' && <Badge tone="plain">তহবিল</Badge>}{project.is_restricted && <Badge tone="wait">সীমাবদ্ধ</Badge>}</div></td>
                  <td>{STATUS_LABEL[project.status]}</td>
                  <td>{project.kind === 'fund' ? '—' : money(project.budget)}</td>
                  <td>{money(project.income)}{project.is_operating_fund && <div className="text-sm text-muted">+ ধার্য {money(project.overhead_received)}</div>}</td>
                  <td>{project.overhead_applicable ? money(project.overhead_allocated) : 'প্রযোজ্য নয়'}</td>
                  <td>{money(project.spent)}</td>
                  <td className={`font-semibold ${project.available.startsWith('-') ? 'text-brand' : ''}`}>{money(project.available)}</td>
                  <td><Badge tone={project.is_public ? 'good' : 'plain'}>{project.is_public ? 'দেখানো হচ্ছে' : 'গোপন'}</Badge></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Panel>
    </>
  )
}
