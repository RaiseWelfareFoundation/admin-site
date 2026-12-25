export interface SessionUser {
  id: number
  full_name: string | null
  mobile: string
  email: string | null
  show_name: boolean
  role: string
  role_name: string
  is_approver: boolean
  permissions: string[]
}

export interface Data<T> {
  data: T
}
