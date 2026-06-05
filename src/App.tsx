import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CartProvider } from './lib/cart'
import { StoreLayout } from './components/store/StoreLayout'
import { StorePage } from './pages/StorePage'
import { StoreProductPage } from './pages/StoreProductPage'
import { StoreContactPage } from './pages/StoreContactPage'
import { StoreHomePage } from './pages/StoreHomePage'

export default function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StoreHomePage />} />
          <Route path="/:company/tiendita" element={<StoreLayout />}>
            <Route path="catalogo" element={<StorePage />} />
            <Route path="catalogo/producto/:productId" element={<StoreProductPage />} />
            <Route path="contacto" element={<StoreContactPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}
