import { useState, useCallback, useMemo } from "react"
import api from "@/services/api"
import { productService } from "@/services/productService"

/**
 * OCR işlem mantığını yöneten hook
 * UI'dan iş mantığını ayırır, test edilebilir hale getirir
 */
export function useOcrProcessor() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null) // [{text, selected, weightTon, pricePerTon}]
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [customerName, setCustomerName] = useState("")

  // --- Dosya işleme ---
  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files[0]
    if (selectedFile) {
      setFile(selectedFile)
      const reader = new FileReader()
      reader.onloadend = () => setPreviewUrl(reader.result)
      reader.readAsDataURL(selectedFile)
      resetResults()
    }
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile)
      const reader = new FileReader()
      reader.onloadend = () => setPreviewUrl(reader.result)
      reader.readAsDataURL(droppedFile)
      resetResults()
    }
  }, [])

  const resetResults = useCallback(() => {
    setResult(null)
    setError(null)
    setSuccess(null)
  }, [])

  const clearAll = useCallback(() => {
    setFile(null)
    setPreviewUrl(null)
    resetResults()
    setCustomerName("")
  }, [resetResults])

  // --- OCR işleme ---
  const processImage = useCallback(async () => {
    if (!file) { setError("Lütfen önce bir fotoğraf seçin."); return }
    setLoading(true)
    setError(null)
    setResult(null)
    setSuccess(null)

    const formData = new FormData()
    formData.append("image", file)

    try {
      const response = await api.post("/ocr/process", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      })
      const data = response.data
      if (data.success) {
        setResult(data.detectedNumbers.map(num => ({
          text: num,
          selected: true,
          weightTon: "",
          pricePerTon: "",
        })))
      } else {
        throw new Error(data.error || "İşlem başarısız")
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Görsel işlenirken bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }, [file])

  // --- Sonuç manipülasyonu ---
  const toggleSelection = useCallback((index) => {
    setResult(prev => prev?.map((item, i) => i === index ? { ...item, selected: !item.selected } : item))
  }, [])

  const updateItemField = useCallback((index, field, value) => {
    setResult(prev => prev?.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }, [])

  // --- Hesaplamalar (memoized) ---
  const getItemTotal = useCallback((item) => {
    const w = parseFloat(item.weightTon)
    const p = parseFloat(item.pricePerTon)
    return (w && p) ? w * p : 0
  }, [])

  const computed = useMemo(() => {
    if (!result) return { grandTotal: 0, selectedCount: 0, allSelectedHaveValues: false }
    const selected = result.filter(i => i.selected)
    const grandTotal = selected.reduce((sum, item) => sum + getItemTotal(item), 0)
    const selectedCount = selected.length
    const allSelectedHaveValues = selected.length > 0 && selected.every(i => i.weightTon && i.pricePerTon)
    return { grandTotal, selectedCount, allSelectedHaveValues }
  }, [result, getItemTotal])

  // --- Veritabanı kaydetme ---
  const handleSaveToDatabase = useCallback(async () => {
    if (!result || computed.selectedCount === 0) return
    if (!customerName.trim()) { setError("Lütfen müşteri adı soyadı girin."); return }
    if (!computed.allSelectedHaveValues) { setError("Lütfen seçili tüm slab'lar için ton ve ton fiyatı girin."); return }

    setLoading(true)
    setError(null)
    let successCount = 0
    let failCount = 0

    try {
      for (const item of result) {
        if (!item.selected) continue
        const w = parseFloat(item.weightTon)
        const p = parseFloat(item.pricePerTon)
        try {
          await productService.createProduct({
            productCode: item.text,
            name: item.text,
            description: "slab",
            category: "slab",
            unitPrice: w * p,
            stockQuantity: 1,
            minimumStock: 1,
            customerName: customerName.trim(),
            weightTon: w,
            pricePerTon: p,
          })
          successCount++
        } catch { failCount++ }
      }
      setSuccess(`${successCount} adet Slab envantere başarıyla eklendi.${failCount > 0 ? ` (${failCount} hata)` : ""}`)
      clearAll()
    } catch {
      setError("Kaydetme sırasında genel bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }, [result, computed.selectedCount, computed.allSelectedHaveValues, customerName, clearAll])

  return {
    // State
    file,
    previewUrl,
    loading,
    result,
    error,
    success,
    customerName,
    setCustomerName,
    // Computed
    ...computed,
    getItemTotal,
    // Actions
    handleFileChange,
    handleDrop,
    processImage,
    toggleSelection,
    updateItemField,
    handleSaveToDatabase,
    clearAll,
  }
}