import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CartProvider } from './lib/cart'
import { StoreLayout } from './components/store/StoreLayout'
import { StorePage } from './pages/StorePage'
import { StoreProductPage } from './pages/StoreProductPage'
import { StoreContactPage } from './pages/StoreContactPage'
import { StoreCartPage } from './pages/StoreCartPage'
import { StoreCheckoutPage } from './pages/StoreCheckoutPage'
import { LandingPage } from './pages/LandingPage'
import { Analytics } from "@vercel/analytics/react"

export default function App() {
  return (
    <CartProvider>
      <Analytics />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/:company" element={<StoreLayout />}>
            <Route index element={<StorePage />} />
            <Route path="producto/:productId" element={<StoreProductPage />} />
            <Route path="categoria/:categorySlug/:subcategorySlug" element={<StorePage />} />
            <Route path="categoria/:categorySlug" element={<StorePage />} />
            <Route path="contacto" element={<StoreContactPage />} />
            <Route path="carrito/confirmar" element={<StoreCheckoutPage />} />
            <Route path="carrito" element={<StoreCartPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  )
}
