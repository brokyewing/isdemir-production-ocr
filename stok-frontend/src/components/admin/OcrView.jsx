import React, { useState } from "react"
import { useOcrProcessor } from "@/hooks/useOcrProcessor"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import {
  Upload, ScanSearch, Loader2, Save, CheckCircle, AlertCircle,
  User, Weight, DollarSign, Camera, Eye, Sparkles
} from "lucide-react"

const OcrView = () => {
  const {
    file,
    previewUrl,
    annotatedUrl,
    ocrMeta,
    samples,
    selectedSampleId,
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
    selectAndProcessSample,
    toggleSelection,
    updateItemField,
    fillDefaultsForSelected,
    handleSaveToDatabase,
  } = useOcrProcessor()

  const [showAnnotated, setShowAnnotated] = useState(true)
  const displayImage = (showAnnotated && annotatedUrl) ? annotatedUrl : previewUrl

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <ScanSearch className="h-6 w-6 text-indigo-600" /> Görüntüden Slab Stok Ekle (YOLOv8 OCR)
          </h1>
          <p className="text-muted-foreground text-sm">
            İki aşamalı YOLOv8 modeli (<code>roi_best.pt</code> + <code>digit.pt</code>) ve PCA sıralama ile çelik slab numaralarını otomatik okuyun
          </p>
        </div>
        {ocrMeta && (
          <div className="flex items-center gap-2">
            <Badge className="bg-emerald-600 text-white">
              {ocrMeta.roiCount} Kütük (ROI)
            </Badge>
            <Badge variant="outline">
              {ocrMeta.digitCount} Rakam Kutusu
            </Badge>
          </div>
        )}
      </div>

      {error && <Alert variant="destructive"><AlertCircle className="h-4 w-4" /><AlertDescription>{error}</AlertDescription></Alert>}
      {success && <Alert variant="success"><CheckCircle className="h-4 w-4" /><AlertDescription>{success}</AlertDescription></Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SOL: Fotoğraf + Hazır İSDEMİR Saha Örnekleri + Müşteri */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base">Slab Fotoğrafı & YOLOv8 Tespiti</CardTitle>
              {annotatedUrl && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => setShowAnnotated((prev) => !prev)}
                >
                  <Eye className="h-3.5 w-3.5 mr-1" />
                  {showAnnotated ? "Orijinal Görseli Gör" : "YOLOv8 Kutularını Gör"}
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                className="relative border-2 border-dashed border-indigo-300 dark:border-indigo-700 rounded-xl p-4 text-center hover:border-indigo-500 transition-colors cursor-pointer bg-indigo-50/40 dark:bg-indigo-950/20"
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                {!displayImage ? (
                  <div className="space-y-2 py-6">
                    <Upload className="h-8 w-8 mx-auto text-indigo-500" />
                    <h3 className="font-semibold text-sm">Slab Fotoğrafı Yükle veya Sürükle</h3>
                    <p className="text-xs text-muted-foreground">
                      JPG / PNG saha fotoğrafı yükleyin veya aşağıdaki hazır İSDEMİR saha örneklerinden birine tıklayın.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <img
                      src={displayImage}
                      alt="Slab OCR Önizleme"
                      className="max-h-72 w-auto mx-auto rounded-lg shadow-md border border-border object-contain"
                    />
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                      {annotatedUrl && showAnnotated
                        ? "Yeşil kutular: YOLOv8 ROI kütük tespiti · Kırmızı: Okunan slab numarası · Yeni dosya için tıklayın"
                        : "Farklı bir fotoğraf yüklemek için tıklayın"}
                    </p>
                  </div>
                )}
              </div>

              <Button
                onClick={processImage}
                disabled={(!file && !selectedSampleId) || loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}
                {loading ? "YOLOv8 Modeli Çalışıyor..." : "Numaraları Oku (YOLOv8 OCR)"}
              </Button>
            </CardContent>
          </Card>

          {/* Hazır İSDEMİR Saha Slab Örnekleri */}
          {samples.length > 0 && (
            <Card className="border-indigo-200 dark:border-indigo-900">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Camera className="h-4 w-4 text-indigo-600" />
                    Hazır İSDEMİR Saha & Döküm Hattı Fotoğrafları (Tek Tıkla Dene)
                  </span>
                  <Badge variant="secondary" className="text-xs">Gerçek Veri Seti</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {samples.map((s) => {
                    const isSelected = selectedSampleId === s.id
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={loading}
                        onClick={() => {
                          setShowAnnotated(true)
                          selectAndProcessSample(s)
                        }}
                        className={`flex items-center gap-3 p-2 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 ring-1 ring-indigo-600"
                            : "border-border hover:border-indigo-400 hover:bg-muted/50"
                        }`}
                      >
                        <img
                          src={s.resolvedImageUrl}
                          alt={s.title}
                          className="h-12 w-16 rounded object-cover shrink-0 border"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold truncate">{s.title}</p>
                          <p className="text-[11px] text-muted-foreground truncate">{s.location}</p>
                          <span className="inline-block mt-0.5 text-[10px] font-mono text-indigo-600 dark:text-indigo-400">
                            {s.slabCount} Slab · Tıkla & Oku
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Müşteri bilgisi */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <User className="h-4 w-4" /> Müşteri / Sevkiyat Bilgisi
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label>Müşteri Firma Adı <span className="text-destructive">*</span></Label>
                <Input
                  placeholder="Örn: Erdemir Çelik Servis Merkezi"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SAĞ: Tespit edilen slab'lar - her birine ayrı ton + fiyat */}
        <div className="space-y-4">
          {result ? (
            <Card className="border-emerald-200 dark:border-emerald-800">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-base flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <CheckCircle className="h-4 w-4" /> Tespit Edilen Slab'lar ({result.length})
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => fillDefaultsForSelected("26.5", "24000")}
                    >
                      <Sparkles className="h-3 w-3 mr-1" /> Standart Ton/Fiyat Doldur
                    </Button>
                    <Badge variant="secondary">{selectedCount} seçili</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="max-h-[420px] overflow-y-auto space-y-2.5 pr-1">
                  {result.map((item, idx) => (
                    <div
                      key={idx}
                      className={`rounded-lg border p-3 transition-colors ${
                        item.selected
                          ? "bg-white dark:bg-background border-emerald-300 dark:border-emerald-700"
                          : "bg-muted/30 border-border opacity-50"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={item.selected}
                            onChange={() => toggleSelection(idx)}
                            className="h-4 w-4 rounded accent-emerald-600 cursor-pointer"
                          />
                          <Badge variant="outline" className="text-[11px] font-mono">#{idx + 1}</Badge>
                          <span className={`text-sm font-bold font-mono ${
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
                </div>

                {grandTotal > 0 && (
                  <div className="rounded-lg border bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-800 p-3 text-center">
                    <p className="text-xs text-muted-foreground">Seçili Slab'ların Genel Toplamı</p>
                    <p className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      ₺{grandTotal.toLocaleString("tr-TR")}
                    </p>
                  </div>
                )}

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
          ) : (
            <Card className="border-dashed">
              <CardContent className="py-16 text-center space-y-3">
                <ScanSearch className="h-12 w-12 mx-auto text-indigo-500/60" />
                <h3 className="font-semibold text-base">YOLOv8 Slab Okuma Hazır</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Soldaki <strong>Hazır İSDEMİR Saha & Döküm Hattı Fotoğrafları</strong>ndan birine tıklayarak veya kendi görselinizi yükleyerek kütük (ROI) tespiti ve rakam okuma sonuçlarını anında görüntüleyin.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default OcrView
