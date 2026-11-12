import React, { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { authService } from "@/services/authService"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Factory, LogIn, UserPlus, Shield, UserCheck, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import isdemirBg from "@/assets/isdemir-bg.jpg"

const Login = () => {
  const { login } = useAuth()
  const [mode, setMode] = useState("login") // "login" | "register"
  const [formData, setFormData] = useState({ username: "", password: "", email: "" })
  const [message, setMessage] = useState("")
  const [isSuccess, setIsSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const performLogin = async (username, password) => {
    setLoading(true)
    setMessage("")
    setIsSuccess(false)

    try {
      const response = await authService.login({ username, password })
      if (response.success) {
        setIsSuccess(true)
        setMessage(`Hoş geldin ${response.username}!`)
        login(response.username, response.role)
      } else {
        setIsSuccess(false)
        setMessage(response.message || "Giriş başarısız")
      }
    } catch {
      setIsSuccess(false)
      setMessage("Giriş başarısız. Lütfen bilgilerinizi kontrol edin.")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (mode === "login") {
      await performLogin(formData.username, formData.password)
      return
    }

    setLoading(true)
    setMessage("")
    setIsSuccess(false)
    try {
      const response = await authService.register({
        username: formData.username,
        password: formData.password,
        email: formData.email,
      })
      if (response.success) {
        setIsSuccess(true)
        setMessage(`Kayıt başarılı! Hoş geldin ${response.username}`)
        login(response.username, response.role)
      } else {
        setIsSuccess(false)
        setMessage(response.message || "Kayıt başarısız")
      }
    } catch {
      setIsSuccess(false)
      setMessage("Kayıt sırasında bir hata oluştu.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-sm scale-105"
        style={{ backgroundImage: `url(${isdemirBg})` }}
      />
      <div className="absolute inset-0 bg-black/55 dark:bg-black/75" />

      <Card className="relative z-10 w-full max-w-md bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-white/20 shadow-2xl">
        <CardHeader className="text-center space-y-3 pb-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
            <Factory className="h-7 w-7" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold tracking-wide">İSDEMİR</CardTitle>
            <CardDescription className="text-sm mt-1">
              YOLOv8 Slab Takip & Stok Yönetim Sistemi
            </CardDescription>
          </div>

          {/* Hızlı Demo Giriş Kartı */}
          <div className="pt-2">
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Tek Tıkla Hızlı Demo Girişi
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => performLogin("admin", "admin123")}
                className="border-indigo-300 dark:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-xs h-9"
              >
                <Shield className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Admin (OCR + Stok)
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading}
                onClick={() => performLogin("operator", "operator123")}
                className="border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs h-9"
              >
                <UserCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                Saha Operatörü
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Sekme Seçici */}
          <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => { setMode("login"); setMessage("") }}
              className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                mode === "login" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => { setMode("register"); setMessage("") }}
              className={`rounded-md py-1.5 transition-colors cursor-pointer ${
                mode === "register" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              Operatör Kaydı
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="space-y-1.5">
              <Label htmlFor="username">Kullanıcı Adı</Label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Örn: admin veya operator"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            {mode === "register" && (
              <div className="space-y-1.5">
                <Label htmlFor="email">Kurumsal E-posta</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ornek@isdemir.com.tr"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="password">Şifre</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Şifrenizi girin"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  İşleniyor...
                </>
              ) : mode === "login" ? (
                <>
                  <LogIn className="h-4 w-4" />
                  Sisteme Giriş Yap
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4" />
                  Hesap Oluştur
                </>
              )}
            </Button>
          </form>

          {message && (
            <Alert variant={isSuccess ? "success" : "destructive"} className="mt-3">
              {isSuccess ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="justify-center border-t pt-4">
          <p className="text-xs text-muted-foreground">
            &copy; 2025 İSDEMİR — YOLOv8 Slab OCR & Envanter Takip Sistemi
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

export default Login
