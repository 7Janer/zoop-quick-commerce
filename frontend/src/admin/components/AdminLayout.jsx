import { Outlet } from 'react-router-dom'
import AdminSidebar from './AdminSidebar'

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-mobile-title">⚡ Zoop Console</div>
        <div className="admin-content"><Outlet /></div>
      </main>
    </div>
  )
}
