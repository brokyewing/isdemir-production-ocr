import React, { useState, useEffect } from "react"
import { productService } from "@/services/productService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Package, CheckCircle, Banknote, RefreshCw, Loader2 } from "lucide-react"
import { StockDistributionChart } from "@/components/charts/StockDistributionChart"
import { CategoryChart } from "@/components/charts/CategoryChart"
import { StockValueChart } from "@/components/charts/StockValueChart"

const DashboardHome = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await productService.getAllProducts()
      setProducts(data)
    } catch (error) {
      console.error("Stats yüklenemedi:", error)
    } finally {
      setLoading(false)
    }
  }

  const totalProducts = products.length
  const activeProducts = products.filter(p => p.stockQuantity > 0).length
  const totalValue = products.reduce((sum, p) => sum + (p.stockQuantity * p.unitPrice), 0)

  const stats = [
    {
      title: "Toplam Ürün",
      value: totalProducts,
      description: "Sistemdeki tüm ürünler",
      icon: Package,
      color: "text-blue-600 dark:text-blue-400",
      bg: "bg-blue-50 dark:bg-blue-950/30",
    },
    {
      title: "Stokta Olan",
      value: activeProducts,
      description: "Stoku bulunan ürünler",
      icon: CheckCircle,
      color: "text-emerald-600 dark:text-emerald-400",
      bg: "bg-emerald-50 dark:bg-emerald-950/30",
    },
    {
      title: "Toplam Envanter Değeri",
      value: `₺${Math.round(totalValue).toLocaleString()}`,
      description: "Stok toplam değeri",
      icon: Banknote,
      color: "text-violet-600 dark:text-violet-400",
      bg: "bg-violet-50 dark:bg-violet-950/30",
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">İSDEMİR Kontrol Paneli</h1>
          <p className="text-muted-foreground">Stok durumu ve envanter özeti</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Yenile
        </Button>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.bg}`}>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loading ? "..." : stat.value}
              </div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      {!loading && products.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <StockDistributionChart products={products} />
          <CategoryChart products={products} />
          <StockValueChart products={products} />
        </div>
      )}
    </div>
  )
}

export default DashboardHome
