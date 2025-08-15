import { Routes, Route } from 'react-router-dom'
import { Layout } from '@/components/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { Login } from '@/pages/Login'
import { Register } from '@/pages/Register'
import { Dashboard } from '@/pages/Dashboard'
import Maintenance from '@/pages/Maintenance'
import { QueryPlayground } from '@/pages/QueryPlayground'
import { ApiKeys } from '@/pages/ApiKeys'
import { UsageLogs } from '@/pages/UsageLogs'
import { PlanBilling } from '@/pages/PlanBilling'
import { Settings } from '@/pages/Settings'
import { Docs } from '@/pages/Docs'

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/maintenance" element={<Maintenance />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/playground" element={<QueryPlayground />} />
                <Route path="/api-keys" element={<ApiKeys />} />
                <Route path="/usage-logs" element={<UsageLogs />} />
                <Route path="/plan-billing" element={<PlanBilling />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/docs" element={<Docs />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

export default App 