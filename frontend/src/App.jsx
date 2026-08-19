import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header'
import CartDrawer from './components/CartDrawer'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import Checkout from './pages/Checkout'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Support from './pages/Support'
import AdminLayout from './admin/components/AdminLayout'
import AdminDashboard from './admin/pages/Dashboard'
import AdminProducts from './admin/pages/Products'
import AdminCategories from './admin/pages/Categories'
import AdminInventory from './admin/pages/Inventory'
import AdminDarkStores from './admin/pages/DarkStores'
import AdminOrders from './admin/pages/Orders'
import AdminSupport from './admin/pages/Support'
import AdminCustomers from './admin/pages/Customers'

export default function App() {
  const location = useLocation()
  const isAdminArea = location.pathname === '/admin' || location.pathname.startsWith('/admin/')

  return (
    <>
      {!isAdminArea && <Header />}
      {!isAdminArea && <CartDrawer />}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/checkout" element={<ProtectedRoute role="CUSTOMER"><Checkout /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute role="CUSTOMER"><Orders /></ProtectedRoute>} />
        <Route path="/orders/:id" element={<ProtectedRoute role="CUSTOMER"><OrderDetail /></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute role="CUSTOMER"><Support /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="inventory" element={<AdminInventory />} />
          <Route path="dark-stores" element={<AdminDarkStores />} />
          <Route path="support" element={<AdminSupport />} />
          <Route path="customers" element={<AdminCustomers />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}
