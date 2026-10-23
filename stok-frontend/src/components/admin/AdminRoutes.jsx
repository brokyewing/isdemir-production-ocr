import React from "react"
import { Routes, Route } from "react-router-dom"
import DashboardHome from "./DashboardHome"
import ProductManagement from "./ProductManagement"
import OcrView from "./OcrView"
import Inventory from "./Inventory"
import Categories from "./Categories"

const AdminRoutes = () => (
  <Routes>
    <Route index element={<DashboardHome />} />
    <Route path="products" element={<ProductManagement />} />
    <Route path="ocr" element={<OcrView />} />
    <Route path="inventory" element={<Inventory />} />
    <Route path="categories" element={<Categories />} />
  </Routes>
)

export default AdminRoutes
