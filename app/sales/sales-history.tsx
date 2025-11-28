'use client'

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { markOrderAsPaid } from "@/app/actions/sales"
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  CalendarClock, 
  Wallet
} from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type OrderWithItems = {
  id: number
  customer_name: string
  order_date: Date
  status: string
  total_amount: any
  items: {
    quantity: number
    product: { name: string }
  }[]
}

export default function SalesHistory({ orders }: { orders: OrderWithItems[] }) {
  const [searchQuery, setSearchQuery] = useState("")
  const [filterStatus, setFilterStatus] = useState<"ALL" | "PRE_ORDER" | "PENDING" | "COMPLETED">("ALL")

  const filteredOrders = orders.filter(order => {
    const matchName = order.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      order.id.toString().includes(searchQuery)
    const matchStatus = filterStatus === "ALL" ? true : order.status === filterStatus
    return matchName && matchStatus
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED": return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200 shadow-none">Lunas</Badge>
      case "PENDING": return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-orange-200 shadow-none">Hutang</Badge>
      case "PRE_ORDER": return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200 shadow-none">PO</Badge>
      default: return <Badge variant="outline">{status}</Badge>
    }
  }

  return (
    <Card className="h-full border-slate-200 shadow-sm flex flex-col">
      <CardHeader className="pb-4 border-b bg-slate-50/50 rounded-t-xl space-y-4">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
            <Wallet className="w-5 h-5 text-slate-500" /> Riwayat Transaksi
          </CardTitle>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Cari Nama Pelanggan / ID..." 
              className="pl-10 bg-white h-10 shadow-sm border-slate-200 focus:border-blue-300 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          <Button 
            variant={filterStatus === "ALL" ? "default" : "outline"} 
            size="sm" 
            onClick={() => setFilterStatus("ALL")}
            className="h-8 text-xs rounded-full px-4"
          >
            Semua
          </Button>
          <Button 
            variant="outline"
            size="sm" 
            onClick={() => setFilterStatus("COMPLETED")}
            className={`h-8 text-xs rounded-full px-4 border transition-all ${filterStatus === "COMPLETED" ? "bg-green-100 text-green-700 border-green-300 ring-1 ring-green-300 font-semibold" : "text-slate-600 hover:bg-green-50 hover:text-green-700"}`}
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Lunas
          </Button>
          <Button 
            variant="outline"
            size="sm" 
            onClick={() => setFilterStatus("PENDING")}
            className={`h-8 text-xs rounded-full px-4 border transition-all ${filterStatus === "PENDING" ? "bg-orange-100 text-orange-700 border-orange-300 ring-1 ring-orange-300 font-semibold" : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"}`}
          >
            <Clock className="w-3.5 h-3.5 mr-1.5" /> Hutang
          </Button>
          <Button 
            variant="outline"
            size="sm" 
            onClick={() => setFilterStatus("PRE_ORDER")}
            className={`h-8 text-xs rounded-full px-4 border transition-all ${filterStatus === "PRE_ORDER" ? "bg-blue-100 text-blue-700 border-blue-300 ring-1 ring-blue-300 font-semibold" : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"}`}
          >
            <CalendarClock className="w-3.5 h-3.5 mr-1.5" /> Pre-Order
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-0 flex-1 overflow-hidden bg-white rounded-b-xl">
        <div className="h-full max-h-[600px] overflow-y-auto">
          <Table>
            <TableHeader className="bg-slate-50 sticky top-0 z-10 shadow-sm">
              <TableRow>
                {/* HEADER: Kiri, Kiri, Kiri, Tengah, Kanan */}
                <TableHead className="w-[120px] px-6 py-4 font-semibold text-slate-600 text-left">ID / Tanggal</TableHead>
                <TableHead className="px-6 py-4 font-semibold text-slate-600 text-left">Pelanggan</TableHead>
                <TableHead className="px-6 py-4 font-semibold text-slate-600 text-left">Detail Barang</TableHead>
                <TableHead className="px-6 py-4 font-semibold text-slate-600 text-center">Status</TableHead>
                <TableHead className="text-right px-6 py-4 font-semibold text-slate-600">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-16 text-slate-400">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="w-8 h-8 opacity-20" />
                      <p>Tidak ada transaksi yang cocok.</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-slate-50 transition border-b border-slate-100 last:border-0">
                    
                    {/* ID & TANGGAL (Kiri) */}
                    <TableCell className="px-6 py-4 align-top text-left">
                      <div className="font-mono text-xs font-bold text-slate-500 bg-slate-100 w-fit px-1.5 py-0.5 rounded mb-1">
                        #{order.id}
                      </div>
                      <div className="text-xs text-slate-500 font-medium">
                        {order.order_date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        <span className="block text-[10px] opacity-70">
                          {order.order_date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </TableCell>

                    {/* PELANGGAN (Kiri) */}
                    <TableCell className="px-6 py-4 align-top font-medium text-slate-700 text-sm text-left">
                      {order.customer_name}
                    </TableCell>

                    {/* DETAIL BARANG (Kiri) */}
                    <TableCell className="px-6 py-4 align-top text-left">
                      <div className="flex flex-col gap-1.5 items-start">
                        {order.items.map((item, i) => (
                          <span key={i} className="text-xs text-slate-600 inline-flex items-center bg-slate-50 px-2 py-1 rounded border border-slate-100 w-fit">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-2"></span>
                            {item.product.name} 
                            <span className="ml-1.5 font-bold text-slate-800">{item.quantity} KG</span>
                          </span>
                        ))}
                      </div>
                    </TableCell>

                    {/* STATUS (Tengah) */}
                    <TableCell className="px-6 py-4 align-top text-center">
                      <div className="flex flex-col gap-2 items-center">
                        {getStatusBadge(order.status)}
                        
                        {order.status === 'PENDING' && (
                          <form action={markOrderAsPaid}>
                            <input type="hidden" name="orderId" value={order.id} />
                            <Button 
                              type="submit" 
                              variant="outline" 
                              size="sm" 
                              className="h-7 text-[10px] px-3 text-blue-600 border-blue-200 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 transition-colors"
                            >
                              Tandai Lunas
                            </Button>
                          </form>
                        )}
                      </div>
                    </TableCell>

                    {/* TOTAL (Kanan) */}
                    <TableCell className="px-6 py-4 text-right align-top font-bold text-slate-700 text-sm">
                      Rp {Number(order.total_amount).toLocaleString('id-ID')}
                    </TableCell>

                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  )
}