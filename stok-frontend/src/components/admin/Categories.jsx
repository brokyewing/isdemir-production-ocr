import React, { useState, useEffect, useMemo } from "react"
import { productService } from "@/services/productService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import { Tags, Layers, Weight, Banknote, FilterX, Loader2 } from "lucide-react"

const Categories = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)

  useEffect(() => {
    productService.getAllProducts()
      .then((data) => setProducts(data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const categorySummaries = useMemo(() => {
    const map = {}
    products.forEach((p) => {
      const cat = p.category || "Diğer Çelik Ürünler"
      if (!map[cat]) {
        map[cat] = {
          name: cat,
          count: 0,
          totalUnits: 0,
          totalTon: 0,
          totalValue: 0,
          lowStockCount: 0,
          items: [],
        }
      }
      const g = map[cat]
      const qty = p.stockQuantity || 0
      const min = p.minimumStock || 0
      const ton = Number(p.weightTon || 0)
      const val = Number(p.unitPrice || 0) * Math.max(1, qty)

      g.count += 1
      g.totalUnits += qty
      g.totalTon += ton
      g.totalValue += val
      if (qty <= min) g.lowStockCount += 1
      g.items.push(p)
    })
    return Object.values(map).sort((a, b) => b.totalValue - a.totalValue)
  }, [products])

  const displayedItems = useMemo(() => {
    if (!activeCategory) return products
    return products.filter((p) => (p.category || "Diğer Çelik Ürünler") === activeCategory)
  }, [products, activeCategory])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Tags className="h-6 w-6 text-indigo-600" /> Ürün & Çelik Kalitesi Kategorileri
          </h1>
          <p className="text-muted-foreground text-sm">
            Yassı çelik slab, sıcak/soğuk hadde rulo ve kalın levha ürün gruplarının tonaj ve değer analizi
          </p>
        </div>
        {activeCategory && (
          <Button variant="outline" size="sm" onClick={() => setActiveCategory(null)}>
            <FilterX className="h-4 w-4" /> Tüm Kategorileri Göster ({products.length})
          </Button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Kategoriler analiz ediliyor...</span>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {categorySummaries.map((cat) => {
              const isSelected = activeCategory === cat.name
              return (
                <Card
                  key={cat.name}
                  onClick={() => setActiveCategory(isSelected ? null : cat.name)}
                  className={`cursor-pointer transition-all hover:shadow-md ${
                    isSelected
                      ? "border-indigo-600 ring-2 ring-indigo-600/30 bg-indigo-50/40 dark:bg-indigo-950/30"
                      : ""
                  }`}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-sm font-bold flex items-center gap-1.5">
                        <Layers className="h-4 w-4 text-indigo-600 shrink-0" />
                        {cat.name}
                      </CardTitle>
                      <Badge variant="secondary" className="text-xs">{cat.count} kalem</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 text-xs">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="flex items-center gap-1"><Weight className="h-3.5 w-3.5" /> Toplam Tonaj</span>
                      <span className="font-semibold text-foreground">
                        {cat.totalTon.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} ton
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="flex items-center gap-1"><Banknote className="h-3.5 w-3.5" /> Toplam Değer</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        ₺{Math.round(cat.totalValue).toLocaleString("tr-TR")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t">
                      <span className="text-muted-foreground">Stok Adedi: <strong>{cat.totalUnits}</strong></span>
                      {cat.lowStockCount > 0 ? (
                        <Badge variant="warning" className="text-[10px]">{cat.lowStockCount} kritik</Badge>
                      ) : (
                        <Badge variant="success" className="text-[10px]">Dengeli</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">
                {activeCategory ? `${activeCategory} Grubu Ürünleri (${displayedItems.length})` : `Tüm Kategori Kayıtları (${displayedItems.length})`}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead className="pl-4">Kod</TableHead>
                    <TableHead>Ürün / Slab Adı</TableHead>
                    <TableHead>Kategori</TableHead>
                    <TableHead>Müşteri</TableHead>
                    <TableHead className="text-right">Tonaj</TableHead>
                    <TableHead className="text-right">Birim Değer</TableHead>
                    <TableHead className="text-center pr-4">Stok</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {displayedItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="pl-4 font-mono text-xs font-semibold">
                        {item.productCode}
                      </TableCell>
                      <TableCell className="text-sm font-medium">{item.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-xs">{item.category || "Genel"}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {item.customerName || "—"}
                      </TableCell>
                      <TableCell className="text-right text-xs font-medium">
                        {item.weightTon ? `${item.weightTon} t` : "—"}
                      </TableCell>
                      <TableCell className="text-right text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        ₺{Number(item.unitPrice || 0).toLocaleString("tr-TR")}
                      </TableCell>
                      <TableCell className="text-center pr-4 font-mono text-xs font-bold">
                        {item.stockQuantity}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}

export default Categories
