import React from "react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { Factory, LayoutDashboard, Package, ScanSearch, ClipboardList, Tags } from "lucide-react"

const adminNavItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/products", icon: Package, label: "Ürün Yönetimi" },
  { to: "/admin/ocr", icon: ScanSearch, label: "Görüntüden Ekle (OCR)" },
  { to: "/admin/inventory", icon: ClipboardList, label: "Envanter" },
  { to: "/admin/categories", icon: Tags, label: "Kategoriler" },
]

const userNavItems = [
  { to: "/user", icon: Package, label: "Ürünler" },
]

export function Sidebar({ role }) {
  const location = useLocation()
  const navItems = role === "admin" ? adminNavItems : userNavItems

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 border-r bg-sidebar-background">
      {/* Brand */}
      <div className="flex items-center gap-3 px-6 py-5 border-b">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600 text-white">
          <Factory className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-wide text-sidebar-foreground">İSDEMİR</h1>
          <p className="text-xs text-muted-foreground">Stok Yönetim</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Yönetim
        </p>
        {navItems.map((item) => {
          const isActive = item.to === "/admin"
            ? location.pathname === "/admin"
            : location.pathname.startsWith(item.to) && item.to !== "/admin"

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
