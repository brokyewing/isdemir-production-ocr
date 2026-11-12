import React, { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { useTheme } from "@/components/theme-provider"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sun, Moon, LogOut, Menu, X, Shield, User,
  Factory, LayoutDashboard, Package, ScanSearch, ClipboardList, Tags
} from "lucide-react"
import { cn } from "@/lib/utils"

const adminNavItems = [
  { to: "/admin", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/admin/products", icon: Package, label: "Ürün Yönetimi" },
  { to: "/admin/ocr", icon: ScanSearch, label: "OCR" },
  { to: "/admin/inventory", icon: ClipboardList, label: "Envanter" },
  { to: "/admin/categories", icon: Tags, label: "Kategoriler" },
]

const userNavItems = [
  { to: "/user", icon: Package, label: "Ürünler" },
]

export function Header() {
  const { user, userRole, logout, isAdmin } = useAuth()
  const { theme, setTheme } = useTheme()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navItems = isAdmin ? adminNavItems : userNavItems

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  return (
    <>
      <header className="sticky top-0 z-50 flex items-center justify-between h-14 px-4 lg:px-6 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>

        {/* Mobile brand */}
        <div className="flex items-center gap-2 lg:hidden">
          <Factory className="h-5 w-5 text-indigo-600" />
          <span className="font-bold">İSDEMİR</span>
        </div>

        {/* Spacer for desktop */}
        <div className="hidden lg:block" />

        {/* Right side */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Separator orientation="vertical" className="h-6" />

          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
              {isAdmin ? <Shield className="h-4 w-4" /> : <User className="h-4 w-4" />}
            </div>
            <div className="hidden sm:block text-right">
              <p className="text-sm font-medium leading-none">{user}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{userRole}</p>
            </div>
          </div>

          <Button variant="outline" size="sm" onClick={logout} className="text-destructive hover:text-destructive">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Çıkış</span>
          </Button>
        </div>
      </header>

      {/* Mobile navigation overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="fixed inset-y-0 left-0 w-64 bg-background border-r p-4 z-50">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-600 text-white">
                <Factory className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold">İSDEMİR</h1>
                <p className="text-xs text-muted-foreground">Stok Yönetim</p>
              </div>
            </div>
            <nav className="space-y-1">
              {navItems.map((item) => {
                const isActive = item.to === "/admin"
                  ? location.pathname === "/admin"
                  : location.pathname.startsWith(item.to) && item.to !== "/admin"
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  )
}
