import React, { useState, useEffect } from "react"
import { productService } from "@/services/productService"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Package, Search, FilterX, Loader2 } from "lucide-react"

const UserDashboard = () => {
  const [products, setProducts] = useState([])
  const [filteredProducts, setFilteredProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("")
  const [categories, setCategories] = useState([])

  useEffect(() => { loadData() }, [])

  useEffect(() => {
    let filtered = products
    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.productCode.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }
    if (selectedCategory) {
      filtered = filtered.filter(p => p.category === selectedCategory)
    }
    setFilteredProducts(filtered)
  }, [products, searchTerm, selectedCategory])

  const loadData = async () => {
    setLoading(true)
    try {
      const [productsData, categoriesData] = await Promise.all([
        productService.getAllProducts(),
        productService.getCategories()
      ])
      setProducts(productsData)
      setCategories(categoriesData)
    } catch (error) {
      console.error("Veriler yüklenemedi:", error)
    } finally {
      setLoading(false)
    }
  }

  const clearFilters = () => {
    setSearchTerm("")
    setSelectedCategory("")
  }

  return (
    <div className="space-y-6">
      {/* Search & Filter */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Ürün adı veya kodu ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Tüm Kategoriler</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <Button variant="outline" size="sm" onClick={clearFilters}>
              <FilterX className="h-4 w-4" /> Temizle
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            {filteredProducts.length} ürün gösteriliyor
            {(searchTerm || selectedCategory) && ` (${products.length} toplam)`}
          </p>
        </CardContent>
      </Card>

      {/* Product Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <span className="ml-2 text-muted-foreground">Ürünler yükleniyor...</span>
        </div>
      ) : filteredProducts.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center">
            <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="font-semibold mb-1">
              {searchTerm || selectedCategory ? "Arama sonucu bulunamadı" : "Henüz ürün yok"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {searchTerm || selectedCategory
                ? "Farklı arama kriterleri deneyin"
                : "Admin tarafından ürün eklenmesini bekleyin"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}

const ProductCard = ({ product }) => {
  const isLowStock = product.stockQuantity <= (product.minimumStock || 0)
  const isOutOfStock = product.stockQuantity === 0
  const totalValue = (product.stockQuantity || 0) * (product.unitPrice || 0)

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <CardTitle className="text-base">{product.name}</CardTitle>
            <Badge variant="outline" className="font-mono text-xs">{product.productCode}</Badge>
          </div>
          {isOutOfStock ? (
            <Badge variant="destructive">Tükendi</Badge>
          ) : isLowStock ? (
            <Badge variant="warning">Kritik</Badge>
          ) : (
            <Badge variant="success">Mevcut</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {product.customerName && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Müşteri</span>
            <span className="font-medium">{product.customerName}</span>
          </div>
        )}
        {product.category && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Kategori</span>
            <Badge variant="secondary">{product.category}</Badge>
          </div>
        )}
        {product.weightTon && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Ağırlık</span>
            <span className="font-medium">{product.weightTon} ton</span>
          </div>
        )}
        {product.pricePerTon && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Ton Fiyatı</span>
            <span className="font-medium">₺{product.pricePerTon?.toLocaleString()}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">Toplam Fiyat</span>
          <span className="font-medium text-emerald-600 dark:text-emerald-400">₺{product.unitPrice?.toLocaleString()}</span>
        </div>
        {product.description && (
          <p className="text-xs text-muted-foreground mt-2 p-2 rounded bg-muted/50">{product.description}</p>
        )}
      </CardContent>
      <CardFooter className="bg-indigo-50/50 dark:bg-indigo-950/20 rounded-b-xl">
        <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
          Fiyat: ₺{product.unitPrice?.toLocaleString()}
        </span>
      </CardFooter>
    </Card>
  )
}

export default UserDashboard
