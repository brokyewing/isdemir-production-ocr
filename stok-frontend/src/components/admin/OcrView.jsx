import React from "react"
import { useOcrProcessor } from "@/hooks/useOcrProcessor"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Upload, ScanSearch, Loader2, Save, CheckCircle, AlertCircle,
  User, Weight, DollarSign
} from "lucide-react"

const OcrView = () => {
  const {
    file,
    previewUrl,
    loading,
    result,
    error,
    success,
    customerName,
    setCustomerName,
    grandTotal,
    selectedCount,
    allSelectedHaveValues,
    getItemTotal,
    handleFileChange,
    handleDrop,
    processImage,
    toggleSelection,
    updateItemField,
    handleSaveToDatabase,
  } = useOcrProcessor()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <ScanSearch className="h-6 w-6" /> Görüntüden Stok Ekle (OCR)
        </h1>
        <p className="text-muted-foreground">Ürün veya kütük üzerindeki numaraları fotoğraftan otomatik tanıyın</p>
      </div>

      {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert variant="success"><CheckCircle className="h-4 w-4" /><AlertDescription>{success}</AlertDescription></Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SOL: Fotoğraf + OCR */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3"><CardTitle className="text-base">Fotoğraf Yükle</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="relative border-2 border-dashed border-indigo-300 dark:border-indigo-700 rounded-xl p-6 text-center hover:border-indigo-500 transition-colors cursor-pointer bg-indigo-50/50 dark:bg-indigo-950/20"
              >
                <input type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                {!previewUrl ? (
                  <div className="space-y-2">
                    <Upload className="h-8 w-8 mx-auto text-indigo-500" />
                    <h3 className="font-semibold text-sm">Fotoğraf Yükle veya Sürükle</h3>
                    <p className="text-xs text-muted-foreground">Sistem üzerindeki yazıları otomatik tanıyacaktır.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <img src={previewUrl} alt="Önizleme" className="max-h-48 mx-auto rounded-lg" />
                    <p className="text-xs text-indigo-600 font-medium">Değiştirmek için tıklayın</p>
                  </div>
                )}
              </div>
              <Button onClick={processImage} disabled={!file || loading} className="w-full bg-indigo-600 hover:bg-indigo-700">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}
                {loading ? "İşleniyor..." : "Numaraları Oku"}
              </Button>
            </CardContent>
          </Card>

          {/* Müşteri bilgisi */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" /> Müşteri Bilgisi</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Müşteri Adı Soyadı <span className="text-destructive">*</span></Label>
                <Input placeholder="Örn: Ahmet Yılmaz" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SAĞ: Tespit edilen slab'lar - her birine ayrı ton + fiyat */}
        <div className="space-y-4">
          {result && (
            <Card className="border-emerald-200 dark:border-emerald-800">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <CheckCircle className="h-4 w-4" /> Tespit Edilen Slab'lar
                  <Badge variant="secondary" className="ml-auto">{selectedCount} seçili</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {result.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3 transition-colors ${
                      item.selected
                        ? "bg-white dark:bg-background border-emerald-300 dark:border-emerald-700"
                        : "bg-muted/30 border-border opacity-50"
                    }`}
                  >
                    {/* Üst: checkbox + slab numarası + toplam */}
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.selected}
                          onChange={() => toggleSelection(idx)}
                          className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                        />
                        <span className={`text-base font-bold font-mono ${
                          item.selected ? "text-emerald-700 dark:text-emerald-400" : "text-muted-foreground line-through"
                        }`}>
                          {item.text}
                        </span>
                      </label>
                      {item.selected && getItemTotal(item) > 0 && (
                        <Badge className="bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border-0">
                          ₺{getItemTotal(item).toLocaleString("tr-TR")}
                        </Badge>
                      )}
                    </div>

                    {/* Alt: ton + ton fiyatı inputları */}
                    {item.selected && (
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs flex items-center gap-1 mb-1">
                            <Weight className="h-3 w-3" /> Ton
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={item.weightTon}
                            onChange={(e) => updateItemField(idx, "weightTon", e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs flex items-center gap-1 mb-1">
                            <DollarSign className="h-3 w-3" /> ₺/Ton
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={item.pricePerTon}
                            onChange={(e) => updateItemField(idx, "pricePerTon", e.target.value)}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Genel toplam */}
                {grandTotal > 0 && (
                  <div className="rounded-lg border bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800 p-3 text-center">
                    <p className="text-xs text-muted-foreground">Genel Toplam</p>
                    <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      ₺{grandTotal.toLocaleString("tr-TR")}
                    </p>
                  </div>
                )}

                {/* Kaydet */}
                <Button
                  onClick={handleSaveToDatabase}
                  disabled={selectedCount === 0 || loading || !customerName.trim() || !allSelectedHaveValues}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 h-11"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  {selectedCount} Slab'ı Envantere Kaydet
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default OcrView