import { Navigate, Route, Routes } from 'react-router'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import { useSession } from './session/context'

export default function App() {
  const { user } = useSession()
  if (user === undefined) return <p role="status" className="p-8 text-muted">লোড হচ্ছে…</p>
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="*" element={user ? <HomePage user={user} /> : <Navigate to="/login" replace />} />
    </Routes>
  )
}
