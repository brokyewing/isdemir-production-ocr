import React, { useState, useEffect, useMemo } from "react"
import { productService } from "@/services/productService"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table"
import {
  Package, Plus, X, Pencil, Trash2, Save, Loader2,
  AlertCircle, CheckCircle, Search, ChevronDown, ChevronRight,
  FolderOpen, Folder, User
} from "lucide-react"

const ProductManagement = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [message, setMessage] = useState({ text: "", type: "" })
  const [searchTerm, setSearchTerm] = useState("")
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const [expandedGroups, setExpandedGroups] = useState({})
  const [formData, setFormData] = useState({
    productCode: "", name: "", description: "", category: "",
    unitPrice: "", stockQuantity: "", minimumStock: "",
    customerName: "", weightTon: "", pricePerTon: ""
  })

  useEffect(() => { loadProducts() }, [])

  const loadProducts = async () => {
    setLoading(true)
    try {
      const data = await productService.getAllProducts()
      setProducts(data)
      setMessage({ text: "", type: "" })
    } catch (error) {
      setMessage({ text: "Ürünler yüklenemedi: " + error.message, type: "error" })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: "", type: "" })
    try {
      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, formData)
        setMessage({ text: "Ürün başarıyla güncellendi!", type: "success" })
      } else {
        await productService.createProduct(formData)
        setMessage({ text: "Ürün başarıyla oluşturuldu!", type: "success" })
      }
      resetForm()
      loadProducts()
    } catch (error) {
      setMessage({ text: "Hata: " + error.message, type: "error" })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      productCode: product.productCode,
      name: product.name,
      description: product.description || "",
      category: product.category || "",
      unitPrice: product.unitPrice?.toString() || "",
      stockQuantity: product.stockQuantity?.toString() || "",
      minimumStock: product.minimumStock?.toString() || "",
      customerName: product.customerName || "",
      weightTon: product.weightTon?.toString() || "",
      pricePerTon: product.pricePerTon?.toString() || ""
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    setLoading(true)
    try {
      await productService.deleteProduct(id)
      setMessage({ text: "Ürün başarıyla silindi!", type: "success" })
      setDeleteConfirm(null)
      loadProducts()
    } catch (error) {
      setMessage({ text: "Silme hatası: " + error.message, type: "error" })
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({ productCode: "", name: "", description: "", category: "", unitPrice: "", stockQuantity: "", minimumStock: "", customerName: "", weightTon: "", pricePerTon: "" })
    setEditingProduct(null)
    setShowForm(false)
  }

  // Filtreleme
  const filteredProducts = products.filter(p =>
    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.productCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.customerName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Müşteri adına göre grupla
  const groupedByCustomer = useMemo(() => {
    const groups = {}
    filteredProducts.forEach(p => {
      const key = p.customerName || "Müşteri Belirtilmemiş"
      if (!groups[key]) groups[key] = []
      groups[key].push(p)
    })
    return groups
  }, [filteredProducts])

  const customerNames = Object.keys(groupedByCustomer).sort()

  const toggleGroup = (name) => {
    setExpandedGroups(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const expandAll = () => {
    const all = {}
    customerNames.forEach(n => { all[n] = true })
    setExpandedGroups(all)
  }

  const collapseAll = () => setExpandedGroups({})

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Package className="h-6 w-6" /> Ürün Yönetimi
          </h1>
          <p className="text-muted-foreground">İSDEMİR stok sistemi ürün yönetimi</p>
        </div>
        <Button
          onClick={() => { showForm ? resetForm() : setShowForm(true) }}
          variant={showForm ? "destructive" : "default"}
          className={!showForm ? "bg-indigo-600 hover:bg-indigo-700" : ""}
        >
          {showForm ? <><X className="h-4 w-4" /> İptal</> : <><Plus className="h-4 w-4" /> Yeni Ürün Ekle</>}
        </Button>
      </div>

      {/* Message */}
      {message.text && (
        <Alert variant={message.type === "error" ? "destructive" : "success"}>
          {message.type === "error" ? <AlertCircle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      {/* Form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {editingProduct ? "Ürün Düzenle" : "Yeni Ürün Ekle"}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Ürün Kodu <span className="text-destructive">*</span></Label>
                  <Input name="productCode" value={formData.productCode} onChange={handleInputChange} placeholder="Örn: LAP001" required />
                </div>
                <div className="space-y-2">
                  <Label>Ürün Adı <span className="text-destructive">*</span></Label>
                  <Input name="name" value={formData.name} onChange={handleInputChange} placeholder="Örn: Slab-A" required />
                </div>
                <div className="space-y-2">
                  <Label>Kategori</Label>
                  <Input name="category" value={formData.category} onChange={handleInputChange} placeholder="Örn: slab" />
                </div>
                <div className="space-y-2">
                  <Label>Müşteri Adı Soyadı</Label>
                  <Input name="customerName" value={formData.customerName} onChange={handleInputChange} placeholder="Örn: Ahmet Yılmaz" />
                </div>
                <div className="space-y-2">
                  <Label>Ağırlık (Ton)</Label>
                  <Input name="weightTon" type="number" step="0.01" value={formData.weightTon} onChange={handleInputChange} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Ton Fiyatı (₺)</Label>
                  <Input name="pricePerTon" type="number" step="0.01" value={formData.pricePerTon} onChange={handleInputChange} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Birim Fiyat (₺) <span className="text-destructive">*</span></Label>
                  <Input name="unitPrice" type="number" step="0.01" value={formData.unitPrice} onChange={handleInputChange} placeholder="0.00" required />
                </div>
                <div className="space-y-2">
                  <Label>Stok Miktarı <span className="text-destructive">*</span></Label>
                  <Input name="stockQuantity" type="number" value={formData.stockQuantity} onChange={handleInputChange} placeholder="0" required />
                </div>
                <div className="space-y-2">
                  <Label>Minimum Stok</Label>
                  <Input name="minimumStock" type="number" value={formData.minimumStock} onChange={handleInputChange} placeholder="0" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Açıklama</Label>
                <Textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Ürün açıklaması..." rows={3} />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {editingProduct ? "Güncelle" : "Kaydet"}
                </Button>
                <Button type="button" variant="outline" onClick={resetForm}>İptal</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Müşteriye göre klasörleme */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-lg">
              Ürün Listesi ({filteredProducts.length})
              <span className="text-sm font-normal text-muted-foreground ml-2">
                • {customerNames.length} müşteri
              </span>
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={expandAll}>Tümünü Aç</Button>
              <Button variant="ghost" size="sm" onClick={collapseAll}>Tümünü Kapa</Button>
              <div className="relative w-56">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Ürün veya müşteri ara..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Yükleniyor...</span>
            </div>
          ) : customerNames.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                {searchTerm ? "Arama sonucu bulunamadı" : "Henüz ürün eklenmemiş."}
              </p>
              {!searchTerm && (
                <Button className="mt-3 bg-indigo-600 hover:bg-indigo-700" onClick={() => setShowForm(true)}>
                  <Plus className="h-4 w-4" /> İlk Ürünü Ekle
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y">
              {customerNames.map(customer => {
                const items = groupedByCustomer[customer]
                const isExpanded = expandedGroups[customer]
                const totalValue = items.reduce((s, p) => s + (p.unitPrice || 0), 0)
                const totalTon = items.reduce((s, p) => s + (p.weightTon || 0), 0)

                return (
                  <div key={customer}>
                    {/* Müşteri başlığı - tıklayınca aç/kapa */}
                    <button
                      onClick={() => toggleGroup(customer)}
                      className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-muted/50 transition-colors text-left"
                    >
                      {isExpanded
                        ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                        : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                      }
                      {isExpanded
                        ? <FolderOpen className="h-5 w-5 text-indigo-500 shrink-0" />
                        : <Folder className="h-5 w-5 text-indigo-500 shrink-0" />
                      }
                      <User className="h-4 w-4 text-muted-foreground shrink-0" />
                      <span className="font-semibold flex-1">{customer}</span>
                      <Badge variant="secondary">{items.length} ürün</Badge>
                      {totalTon > 0 && (
                        <span className="text-xs text-muted-foreground ml-1">
                          {totalTon.toLocaleString("tr-TR")} ton
                        </span>
                      )}
                      <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 ml-2 min-w-[100px] text-right">
                        ₺{totalValue.toLocaleString("tr-TR")}
                      </span>
                    </button>

                    {/* Açılan içerik - ürünler tablosu */}
                    {isExpanded && (
                      <div className="bg-muted/20 border-t">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-muted/30">
                              <TableHead className="pl-14">Slab No / Kod</TableHead>
                              <TableHead className="text-right">Ton</TableHead>
                              <TableHead className="text-right">₺/Ton</TableHead>
                              <TableHead className="text-right">Toplam Fiyat</TableHead>
                              <TableHead className="text-right">İşlemler</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {items.map(product => (
                              <TableRow key={product.id} className="hover:bg-muted/40">
                                <TableCell className="pl-14">
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline" className="font-mono text-xs">{product.productCode}</Badge>
                                    {product.name !== product.productCode && (
                                      <span className="text-xs text-muted-foreground">{product.name}</span>
                                    )}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right text-sm font-medium">
                                  {product.weightTon ? `${product.weightTon} t` : "—"}
                                </TableCell>
                                <TableCell className="text-right text-sm">
                                  {product.pricePerTon ? `₺${product.pricePerTon.toLocaleString("tr-TR")}` : "—"}
                                </TableCell>
                                <TableCell className="text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                  ₺{product.unitPrice?.toLocaleString("tr-TR")}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1">
                                    <Button variant="ghost" size="icon" onClick={() => handleEdit(product)} className="h-7 w-7">
                                      <Pencil className="h-3.5 w-3.5" />
                                    </Button>
                                    {deleteConfirm === product.id ? (
                                      <div className="flex items-center gap-1">
                                        <Button variant="destructive" size="sm" className="h-7 text-xs" onClick={() => handleDelete(product.id)}>Sil</Button>
                                        <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setDeleteConfirm(null)}>Vazgeç</Button>
                                      </div>
                                    ) : (
                                      <Button variant="ghost" size="icon" onClick={() => setDeleteConfirm(product.id)} className="text-destructive hover:text-destructive h-7 w-7">
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </Button>
                                    )}
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                            {/* Müşteri toplam satırı */}
                            <TableRow className="bg-muted/40 border-t-2">
                              <TableCell className="pl-14 font-semibold text-sm" colSpan={2}>
                                Toplam ({items.length} ürün)
                              </TableCell>
                              <TableCell className="text-right text-sm font-medium">
                                {totalTon > 0 && `${totalTon.toLocaleString("tr-TR")} t`}
                              </TableCell>
                              <TableCell className="text-right font-bold text-emerald-600 dark:text-emerald-400">
                                ₺{totalValue.toLocaleString("tr-TR")}
                              </TableCell>
                              <TableCell />
                            </TableRow>
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Genel Toplam */}
              <div className="px-4 py-3 bg-indigo-50/50 dark:bg-indigo-950/20 flex items-center justify-between">
                <span className="font-semibold text-sm">
                  Genel Toplam: {filteredProducts.length} ürün • {customerNames.length} müşteri
                </span>
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                  ₺{filteredProducts.reduce((s, p) => s + (p.unitPrice || 0), 0).toLocaleString("tr-TR")}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ProductManagement
