import React, { useState, useEffect, useMemo } from "react"
import { productService } from "@/services/productService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  ClipboardList, Search, Plus, Minus, RefreshCw, AlertTriangle,
  CheckCircle, PackageX, Weight, Loader2
} from "lucide-react"

const Inventory = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [updatingId, setUpdatingId] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all") // all | low | out | ok
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    loadInventory()
  }, [])

  const loadInventory = async () => {
    setLoading(true)
    try {
      const data = await productService.getAllProducts()
      setProducts(data)
    } catch (err) {
      setFeedback({ type: "error", text: "Envanter yüklenemedi: " + err.message })
    } finally {
      setLoading(false)
    }
  }

  const adjustStock = async (product, delta) => {
    const current = product.stockQuantity || 0
    const nextQty = Math.max(0, current + delta)
    if (nextQty === current) return

    setUpdatingId(product.id)
    setFeedback(null)
    try {
      const updated = await productService.updateStock(product.id, nextQty)
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stockQuantity: updated?.stockQuantity ?? nextQty } : p))
      )
      setFeedback({
        type: "success",
        text: `${product.productCode} stok miktarı ${current} → ${nextQty} adet olarak güncellendi (${delta > 0 ? `+${delta} giriş` : `${delta} sevkiyat çıkışı`}).`,
      })
    } catch (err) {
      setFeedback({ type: "error", text: err.message || "Stok güncellenemedi" })
    } finally {
      setUpdatingId(null)
    }
  }

  const metrics = useMemo(() => {
    const totalItems = products.length
    const totalUnits = products.reduce((s, p) => s + (p.stockQuantity || 0), 0)
    const totalTon = products.reduce(
      (s, p) => s + (Number(p.weightTon || 0) * Math.max(1, p.stockQuantity || 0)),
      0
    )
    const outCount = products.filter((p) => (p.stockQuantity || 0) === 0).length
    const lowCount = products.filter(
      (p) => (p.stockQuantity || 0) > 0 && (p.stockQuantity || 0) <= (p.minimumStock || 0)
    ).length
    return { totalItems, totalUnits, totalTon, outCount, lowCount }
  }, [products])

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const qty = p.stockQuantity || 0
      const min = p.minimumStock || 0
      if (statusFilter === "out" && qty !== 0) return false
      if (statusFilter === "low" && !(qty > 0 && qty <= min)) return false
      if (statusFilter === "ok" && qty <= min) return false

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        return (
          p.productCode?.toLowerCase().includes(q) ||
          p.name?.toLowerCase().includes(q) ||
          p.customerName?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [products, statusFilter, searchTerm])

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ClipboardList className="h-6 w-6 text-indigo-600" /> Envanter & Saha Stok Hareketleri
          </h1>
          <p className="text-muted-foreground text-sm">
            Slab istif durumu, kritik stok eşikleri ve hızlı üretim girişi / sevkiyat çıkışı
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={loadInventory} disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          Envanteri Yenile
        </Button>
      </div>

      {feedback && (
        <Alert variant={feedback.type === "error" ? "destructive" : "success"}>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{feedback.text}</AlertDescription>
        </Alert>
      )}

      {/* KPI Kartları */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Toplam Kalem / Birim</CardTitle>
            <ClipboardList className="h-4 w-4 text-indigo-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalItems} Kalem</div>
            <p className="text-xs text-muted-foreground mt-1">Sahada {metrics.totalUnits} toplam slab/rulo</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Toplam Saha Tonajı</CardTitle>
            <Weight className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {metrics.totalTon.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} Ton
            </div>
            <p className="text-xs text-muted-foreground mt-1">Aktif slab ve rulo ağırlığı</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Kritik Stok Uyarısı</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{metrics.lowCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Minimum stok sınırında olanlar</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-medium text-muted-foreground">Tükenen Kalemler</CardTitle>
            <PackageX className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.outCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Acil döküm/üretim bekleyen</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtre ve Envanter Tablosu */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all", label: `Tümü (${products.length})` },
                { id: "low", label: `Kritik Stok (${metrics.lowCount})` },
                { id: "out", label: `Tükenenler (${metrics.outCount})` },
                { id: "ok", label: "Yeterli Stok" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  type="button"
                  size="sm"
                  variant={statusFilter === tab.id ? "default" : "outline"}
                  onClick={() => setStatusFilter(tab.id)}
                  className={statusFilter === tab.id ? "bg-indigo-600 hover:bg-indigo-700 h-8 text-xs" : "h-8 text-xs"}
                >
                  {tab.label}
                </Button>
              ))}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Slab kodu, müşteri veya kategori ara..."
                className="pl-9 h-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="pl-4">Slab / Ürün Kodu</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Müşteri</TableHead>
                <TableHead className="text-right">Tonaj</TableHead>
                <TableHead className="text-center">Mevcut / Min</TableHead>
                <TableHead className="text-center">Durum</TableHead>
                <TableHead className="text-right pr-4">Hızlı Giriş / Çıkış</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.map((p) => {
                const qty = p.stockQuantity || 0
                const min = p.minimumStock || 0
                const isOut = qty === 0
                const isLow = !isOut && qty <= min
                const isBusy = updatingId === p.id

                return (
                  <TableRow key={p.id} className="hover:bg-muted/30">
                    <TableCell className="pl-4">
                      <div className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {p.productCode}
                      </div>
                      <div className="text-xs text-muted-foreground">{p.name}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">{p.category || "Genel"}</Badge>
                    </TableCell>
                    <TableCell className="text-xs font-medium">
                      {p.customerName || "Stok / Tahsissiz"}
                    </TableCell>
                    <TableCell className="text-right text-xs font-medium">
                      {p.weightTon ? `${p.weightTon} t` : "—"}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm font-bold">
                      {qty} <span className="text-xs font-normal text-muted-foreground">/ {min}</span>
                    </TableCell>
                    <TableCell className="text-center">
                      {isOut ? (
                        <Badge variant="destructive">Tükendi</Badge>
                      ) : isLow ? (
                        <Badge variant="warning">Kritik</Badge>
                      ) : (
                        <Badge variant="success">Stokta</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-4">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy || qty === 0}
                          onClick={() => adjustStock(p, -1)}
                          className="h-7 px-2 text-xs"
                          title="Sevkiyat Çıkışı (-1)"
                        >
                          <Minus className="h-3 w-3" /> 1
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => adjustStock(p, 1)}
                          className="h-7 px-2 text-xs border-emerald-300 text-emerald-700 dark:text-emerald-400"
                          title="Üretim Girişi (+1)"
                        >
                          <Plus className="h-3 w-3" /> 1
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => adjustStock(p, 5)}
                          className="h-7 px-2 text-xs border-indigo-300 text-indigo-700 dark:text-indigo-400"
                          title="Parti Girişi (+5)"
                        >
                          +5
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default Inventory
