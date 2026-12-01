import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'
import { AdminInventoryPage } from './pages/AdminInventoryPage'
import { AdminOrdersPage } from './pages/AdminOrdersPage'
import { CartPage } from './pages/CartPage'
import { CatalogPage } from './pages/CatalogPage'
import { KitsPage } from './pages/KitsPage'
import { LandingPage } from './pages/LandingPage'
import { LoginPage } from './pages/LoginPage'
import { MyOrdersPage } from './pages/MyOrdersPage'
import { ProductDetailPage } from './pages/ProductDetailPage'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <HashRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<LandingPage />} />
              <Route path="catalogo" element={<CatalogPage />} />
              <Route path="producto/:slug" element={<ProductDetailPage />} />
              <Route path="kits" element={<KitsPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="carrito" element={<CartPage />} />
              <Route path="mis-reservas" element={<MyOrdersPage />} />
              <Route path="admin" element={<AdminOrdersPage />} />
              <Route path="admin/inventario" element={<AdminInventoryPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </HashRouter>
      </CartProvider>
    </AuthProvider>
  )
}
