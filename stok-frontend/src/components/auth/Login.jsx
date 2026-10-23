import React, { useState } from "react"
import { useAuth } from "@/context/AuthContext"
import { authService } from "@/services/authService"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Factory, LogIn, Loader2, AlertCircle, CheckCircle } from "lucide-react"
import isdemirBg from "@/assets/isdemir-bg.jpg"

const Login = () => {
  const { login } = useAuth()
  const [formData, setFormData] = useState({ username: "", password: "" })
  const [message, setMessage] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage("")

    try {
      const response = await authService.login(formData)
      if (response.success) {
        login(response.username, response.role)
        setMessage(`Hoş geldin ${response.username}!`)
      } else {
        setMessage(response.message || "Giriş başarısız")
      }
    } catch (error) {
      setMessage("Giriş başarısız. Lütfen bilgilerinizi kontrol edin.")
    } finally {
      setLoading(false)
    }
  }

  const isSuccess = message.includes("Hoş geldin")

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat blur-sm scale-105"
        style={{ backgroundImage: `url(${isdemirBg})` }}
      />
      <div className="absolute inset-0 bg-black/50 dark:bg-black/70" />

      <Card className="relative z-10 w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-white/20">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30">
            <Factory className="h-8 w-8" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold tracking-wide">İSDEMİR</CardTitle>
            <CardDescription className="text-base mt-1">Stok Yönetim Sistemi</CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Kullanıcı Adı</Label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Kullanıcı adınızı girin"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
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
                  Giriş yapılıyor...
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  Sisteme Giriş Yap
                </>
              )}
            </Button>
          </form>

          {message && (
            <Alert variant={isSuccess ? "success" : "destructive"} className="mt-4">
              {isSuccess ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-xs text-muted-foreground">
            &copy; 2025 İSDEMİR - Stok Yönetim Sistemi
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}

export default Login
