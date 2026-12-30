import { useState } from 'react'
import { toast } from 'react-toastify'
import { Form } from '@components/Form'
import { PanelSkeleton } from '@components/skeletons'
import { Async, Badge, Button, ErrorNotice, Fields, PageTitle, Panel, SelectField, Table, TextField } from '@components/ui'
import { api, ApiError, asApiError } from '@libraries/api'
import { bn, day } from '@libraries/format'
import type { Data, Page, PersonalPermission, Roles, UserRow } from '@libraries/types'
import { useApi } from '@libraries/useApi'

function RoleTable({ data: { roles, permissions }, onChanged }: { data: Roles; onChanged: () => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function change(role: Roles['roles'][number], permission: string, isGiven: boolean) {
    const path = `/admin/roles/${role.id}/permissions/${permission}`
    setBusy(`${role.id}/${permission}`)
    setError(null)
    try {
      await (isGiven ? api.put(path) : api.delete(path))
      toast.success(`${role.name}: পারমিশন ${isGiven ? 'দেওয়া' : 'তুলে নেওয়া'} হয়েছে।`)
      onChanged()
    } catch (caught) {
      setError(asApiError(caught).message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <Panel title="রোল অনুযায়ী পারমিশন">
      <p className="text-sm text-muted">টিক বদলালেই সংরক্ষণ হয় এবং অডিট লগে লেখা থাকে। সুপার অ্যাডমিন ও নিরীক্ষকের পারমিশন বদলানো যায় না।</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <Table head={['পারমিশন', ...roles.map((role) => `${role.name} (${bn(role.users_count)})`)]} empty={permissions.length === 0}>
        {permissions.map(({ code, description }) => (
          <tr key={code}>
            <td>{description}<div className="text-sm text-muted">{code}</div></td>
            {roles.map((role) => {
              const isGiven = role.permissions.includes(code)
              return (
                <td key={role.id}>
                  <input type="checkbox" className="size-5 accent-brand" aria-label={`${role.name}: ${description}`} checked={isGiven} disabled={role.is_locked || busy !== null} onChange={() => void change(role, code, !isGiven)} />
                </td>
              )
            })}
          </tr>
        ))}
      </Table>
    </Panel>
  )
}

async function findUser(mobile: string): Promise<UserRow> {
  const { data } = await api.get<Page<UserRow>>(`/admin/users?search=${encodeURIComponent(mobile)}`)
  const [user] = data
  if (data.length !== 1) throw new ApiError(422, data.length ? 'একাধিক ব্যক্তি মিলেছে। পুরো মোবাইল নম্বর লিখুন।' : 'এই নম্বরে কেউ নেই।')
  return user
}

function PersonalPermissions({ permissions }: { permissions: Roles['permissions'] }) {
  const [error, setError] = useState<string | null>(null)
  const { state, reload } = useApi<Data<PersonalPermission[]>>('/admin/user-permissions')

  async function remove({ user_id, permission }: PersonalPermission) {
    setError(null)
    try {
      await api.delete(`/admin/users/${user_id}/permissions/${permission}`)
      toast.success('বিশেষ পারমিশন তুলে নেওয়া হয়েছে।')
      reload()
    } catch (caught) {
      setError(asApiError(caught).message)
    }
  }

  return (
    <Panel title="ব্যক্তির জন্য বিশেষ পারমিশন">
      <p className="text-sm text-muted">রোলের উপর বাড়তি দেওয়া (+) বা কেড়ে নেওয়া (−)। কেড়ে নেওয়া সবসময় জেতে।</p>
      {error && <ErrorNotice>{error}</ErrorNotice>}
      <Form
        submitLabel="সংরক্ষণ করুন"
        resets
        onSubmit={async (values) => {
          const user = await findUser(String(values.get('mobile')))
          await api.put(`/admin/users/${user.id}/permissions/${String(values.get('permission'))}`, { effect: values.get('effect') })
          toast.success(`${user.full_name ?? user.mobile}-এর পারমিশন সংরক্ষণ হয়েছে।`)
          reload()
        }}
      >
        <Fields>
          <TextField label="ব্যক্তির মোবাইল নম্বর" name="mobile" inputMode="tel" />
          <SelectField label="পারমিশন" name="permission">{permissions.map(({ code, description }) => <option key={code} value={code}>{description}</option>)}</SelectField>
          <SelectField label="কী করবেন" name="effect"><option value="allow">বাড়তি দেওয়া (+)</option><option value="deny">কেড়ে নেওয়া (−)</option></SelectField>
        </Fields>
      </Form>
      <Async state={state}>
        {({ data }) => (
          <Table head={['ব্যক্তি', 'রোল', 'পারমিশন', 'কে, কবে', '']} empty={data.length === 0}>
            {data.map((row) => (
              <tr key={`${row.user_id}-${row.permission}`}>
                <td>{row.full_name ?? '—'}</td><td>{row.role_name}</td>
                <td><Badge tone={row.effect === 'allow' ? 'good' : 'bad'}>{row.effect === 'allow' ? '+' : '−'} {row.description}</Badge></td>
                <td>{row.granted_by ?? '—'}<div className="text-sm text-muted">{day(row.granted_at)}</div></td>
                <td><Button size="small" variant="chip" onClick={() => void remove(row)}>সরান</Button></td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
    </Panel>
  )
}

export function RolesPage() {
  const { state, reload } = useApi<Data<Roles>>('/admin/roles')
  return (
    <>
      <PageTitle title="রোল ও পারমিশন" text="কোন রোল কী করতে পারবে তা এখান থেকে ঠিক হয়" />
      <Async state={state} skeleton={<PanelSkeleton />}>{({ data }) => <><RoleTable data={data} onChanged={reload} /><PersonalPermissions permissions={data.permissions} /></>}</Async>
    </>
  )
}
