import { Route, Routes } from 'react-router-dom'
import { MainLayout } from './components/layout/MainLayout/MainLayout'
import { CategoriesPage } from './pages/categories/pages/CategoriesPage'
import { CategoryPage } from './pages/categories/pages/CategoryPage'
import { EnquiryPage } from './pages/enquiries/pages/EnquiryPage'
import { HomePage } from './pages/home/pages/HomePage'
import { ProductDetailsPage } from './pages/products/pages/ProductDetailsPage'
import { SearchPage } from './pages/search/pages/SearchPage'
import { NotFoundPage } from './pages/NotFoundPage'

export function AppRouter() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route element={<HomePage />} index />
        <Route element={<CategoriesPage />} path="categories" />
        <Route element={<CategoryPage />} path="categories/:category" />
        <Route element={<SearchPage />} path="search" />
        <Route element={<ProductDetailsPage />} path="products/:id" />
        <Route element={<EnquiryPage />} path="products/:id/enquire" />
        <Route element={<NotFoundPage />} path="*" />
      </Route>
    </Routes>
  )
}
