import { NavLink } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Search,
  Key, 
  BarChart3, 
  CreditCard, 
  Settings, 
  FileText 
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Query Playground', href: '/playground', icon: Search },
  { name: 'API Keys', href: '/api-keys', icon: Key },
  { name: 'Usage Logs', href: '/usage-logs', icon: BarChart3 },
  { name: 'Plan & Billing', href: '/plan-billing', icon: CreditCard },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Docs', href: '/docs', icon: FileText },
]

export function Sidebar() {
  return (
    <div className="w-64 bg-gray-800 dark:bg-gray-800 light:bg-white border-r border-gray-700 dark:border-gray-700 light:border-gray-200 flex-shrink-0">
      <div className="flex items-center px-6 py-4 border-b border-gray-700 dark:border-gray-700 light:border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">C</span>
          </div>
          <span className="text-white dark:text-white light:text-gray-900 font-semibold text-lg">Cortex</span>
        </div>
      </div>
      
      <nav className="mt-6 px-3">
        <div className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `sidebar-item ${isActive ? 'active' : ''}`
                }
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </NavLink>
            )
          })}
        </div>
      </nav>
    </div>
  )
} 