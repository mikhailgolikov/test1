import type { ReactNode } from 'react'
import { BrowserRouter, NavLink, Route, Routes } from 'react-router-dom'
import { DishDetailPage } from './pages/DishDetailPage.tsx'
import { DishEditPage } from './pages/DishEditPage.tsx'
import { DishesPage } from './pages/DishesPage.tsx'
import { ProductDetailPage } from './pages/ProductDetailPage.tsx'
import { ProductEditPage } from './pages/ProductEditPage.tsx'
import { ProductsPage } from './pages/ProductsPage.tsx'
import './App.css'

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="app">
      <header className="top">
        <div className="brand">Книга рецептов</div>
        <nav className="nav">
          <NavLink
            data-testid="nav-products"
            to="/products"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            Продукты
          </NavLink>
          <NavLink
            data-testid="nav-dishes"
            to="/dishes"
            className={({ isActive }) => (isActive ? 'active' : '')}
          >
            Блюда
          </NavLink>
        </nav>
      </header>
      <main className="main">{children}</main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<ProductsPage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/products/new" element={<ProductEditPage />} />
          <Route path="/products/:id" element={<ProductDetailPage />} />
          <Route path="/products/:id/edit" element={<ProductEditPage />} />
          <Route path="/dishes" element={<DishesPage />} />
          <Route path="/dishes/new" element={<DishEditPage />} />
          <Route path="/dishes/:id" element={<DishDetailPage />} />
          <Route path="/dishes/:id/edit" element={<DishEditPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
