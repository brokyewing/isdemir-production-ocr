import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tags } from "lucide-react"

const Categories = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <Tags className="h-6 w-6" /> Kategori Yönetimi
      </h1>
      <p className="text-muted-foreground">Ürün kategori sistemi</p>
    </div>

    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Kategori Sistemi
          <Badge variant="secondary">Yakında</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-3">Bu bölümde şunlar olacak:</p>
        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
          <li>Kategori ekleme/düzenleme</li>
          <li>Alt kategori yönetimi</li>
          <li>Kategori bazında raporlar</li>
          <li>Kategori performans analizi</li>
        </ul>
      </CardContent>
    </Card>
  </div>
)

export default Categories
