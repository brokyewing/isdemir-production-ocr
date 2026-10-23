import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ClipboardList } from "lucide-react"

const Inventory = () => (
  <div className="space-y-6">
    <div>
      <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
        <ClipboardList className="h-6 w-6" /> Envanter Yönetimi
      </h1>
      <p className="text-muted-foreground">Depo ve stok takip sistemi</p>
    </div>

    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Envanter Sistemi
          <Badge variant="secondary">Yakında</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground mb-3">Bu bölümde şunlar olacak:</p>
        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
          <li>Stok giriş/çıkış kayıtları</li>
          <li>Envanter sayım raporları</li>
          <li>Depo lokasyon yönetimi</li>
          <li>Stok hareket geçmişi</li>
        </ul>
      </CardContent>
    </Card>
  </div>
)

export default Inventory
