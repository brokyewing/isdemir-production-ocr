import React from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const COLORS = ["#10b981", "#f59e0b", "#ef4444"]

export function StockDistributionChart({ products }) {
  const normal = products.filter(p => p.stockQuantity > (p.minimumStock || 0)).length
  const critical = products.filter(p => p.stockQuantity > 0 && p.stockQuantity <= (p.minimumStock || 0)).length
  const outOfStock = products.filter(p => p.stockQuantity === 0).length

  const data = [
    { name: "Normal", value: normal },
    { name: "Kritik", value: critical },
    { name: "Tükendi", value: outOfStock },
  ].filter(d => d.value > 0)

  if (data.length === 0) return null

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Stok Durumu Dağılımı</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={4}
              dataKey="value"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
