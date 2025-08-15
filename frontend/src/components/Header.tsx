import { Copy, RefreshCw, User, LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { ThemeToggle } from './ThemeToggle'
import { Notifications } from './Notifications'
import toast from 'react-hot-toast'

export function Header() {
  const { logout, user } = useAuthStore();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <header className="bg-gray-800 dark:bg-gray-800 light:bg-white border-b border-gray-700 dark:border-gray-700 light:border-gray-200 px-6 py-4 flex-shrink-0">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button className="btn-secondary flex items-center space-x-2">
            <Copy className="w-4 h-4" />
            <span>Copy Project ID</span>
          </button>
          <button className="p-2 text-gray-400 hover:text-white transition-colors">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <Notifications />
          <div className="flex items-center space-x-3">
            <span className="text-gray-300 text-sm">
              {user?.name || 'User'}
            </span>
            <button
              onClick={handleLogout}
              className="p-2 text-gray-400 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        </div>
      </div>
    </header>
  )
} 