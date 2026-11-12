import { useState, useCallback, useMemo, useEffect } from "react"
import api, { resolveApiAssetUrl } from "@/services/api"
import { productService } from "@/services/productService"

/**
 * OCR işlem mantığını yöneten hook
 * Yüklenen görselleri ve hazır İSDEMİR saha slab fotoğraflarını YOLOv8 ile işler.
 */
export function useOcrProcessor() {
  const [file, setFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  const [annotatedUrl, setAnnotatedUrl] = useState(null)
  const [ocrMeta, setOcrMeta] = useState(null)
  const [samples, setSamples] = useState([])
  const [selectedSampleId, setSelectedSampleId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null) // [{text, selected, weightTon, pricePerTon}]
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [customerName, setCustomerName] = useState("Erdemir Çelik Servis Merkezi")

  useEffect(() => {
    let active = true
    api.get("/ocr/samples")
      .then((res) => {
        if (!active) return
        const list = (res.data?.samples || []).map((s) => ({
          ...s,
          resolvedImageUrl: resolveApiAssetUrl(s.imageUrl),
        }))
        setSamples(list)
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const resetResults = useCallback(() => {
    setResult(null)
    setAnnotatedUrl(null)
    setOcrMeta(null)
    setError(null)
    setSuccess(null)
  }, [])

  const handleFileChange = useCallback((e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setSelectedSampleId(null)
      const reader = new FileReader()
      reader.onloadend = () => setPreviewUrl(reader.result)
      reader.readAsDataURL(selectedFile)
      resetResults()
    }
  }, [resetResults])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile)
      setSelectedSampleId(null)
      const reader = new FileReader()
      reader.onloadend = () => setPreviewUrl(reader.result)
      reader.readAsDataURL(droppedFile)
      resetResults()
    }
  }, [resetResults])

  const clearAll = useCallback(() => {
    setFile(null)
    setSelectedSampleId(null)
    setPreviewUrl(null)
    resetResults()
  }, [resetResults])

  const applyOcrResponse = useCallback((data) => {
    if (data?.success && Array.isArray(data.detectedNumbers)) {
      setResult(data.detectedNumbers.map((num, idx) => ({
        text: num,
        selected: true,
        weightTon: (25.0 + (idx % 4) * 1.2).toFixed(1),
        pricePerTon: "24000",
      })))
      if (data.annotatedImage) {
        setAnnotatedUrl(data.annotatedImage)
      }
      setOcrMeta({
        roiCount: data.roiCount ?? data.detectedNumbers.length,
        digitCount: data.digitCount ?? data.detectedNumbers.length * 12,
        mode: data.mode || "yolov8",
        sampleTitle: data.sampleTitle || null,
      })
    } else {
      throw new Error(data?.error || "İşlem başarısız")
    }
  }, [])

  const selectAndProcessSample = useCallback(async (sample) => {
    if (!sample) return
    setFile(null)
    setSelectedSampleId(sample.id)
    setPreviewUrl(sample.resolvedImageUrl)
    setLoading(true)
    resetResults()

    try {
      const response = await api.post(`/ocr/process-sample/${encodeURIComponent(sample.id)}`, null, {
        timeout: 60000,
      })
      applyOcrResponse(response.data)
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Örnek görsel işlenirken hata oluştu.")
    } finally {
      setLoading(false)
    }
  }, [applyOcrResponse, resetResults])

  const processImage = useCallback(async () => {
    if (selectedSampleId && !file) {
      const sample = samples.find((s) => s.id === selectedSampleId)
      if (sample) {
        await selectAndProcessSample(sample)
        return
      }
    }
    if (!file) {
      setError("Lütfen önce bir fotoğraf seçin veya aşağıdaki saha örneklerinden birine tıklayın.")
      return
    }
    setLoading(true)
    resetResults()

    const formData = new FormData()
    formData.append("image", file)

    try {
      const response = await api.post("/ocr/process", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      })
      applyOcrResponse(response.data)
    } catch (err) {
      setError(err.response?.data?.error || err.message || "Görsel işlenirken bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }, [file, selectedSampleId, samples, selectAndProcessSample, applyOcrResponse, resetResults])

  const toggleSelection = useCallback((index) => {
    setResult(prev => prev?.map((item, i) => i === index ? { ...item, selected: !item.selected } : item))
  }, [])

  const updateItemField = useCallback((index, field, value) => {
    setResult(prev => prev?.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }, [])

  const fillDefaultsForSelected = useCallback((defaultTon = "26.5", defaultPrice = "24000") => {
    setResult(prev => prev?.map(item => item.selected ? {
      ...item,
      weightTon: item.weightTon || defaultTon,
      pricePerTon: item.pricePerTon || defaultPrice,
    } : item))
  }, [])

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
            name: `Slab #${item.text}`,
            description: "YOLOv8 OCR ile saha fotoğrafından otomatik kaydedilen çelik slab",
            category: "Yassı Çelik Slab",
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
      setResult(null)
    } catch {
      setError("Kaydetme sırasında genel bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }, [result, computed.selectedCount, computed.allSelectedHaveValues, customerName])

  return {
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
    ...computed,
    getItemTotal,
    handleFileChange,
    handleDrop,
    processImage,
    selectAndProcessSample,
    toggleSelection,
    updateItemField,
    fillDefaultsForSelected,
    handleSaveToDatabase,
    clearAll,
  }
}
