'use client'

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { fulfillPreOrder } from "@/app/actions/preorder"
import { Package, CheckCircle2, Clock, DollarSign } from "lucide-react"

// Tipe data minimal yang dibutuhkan dialog ini
type OrderData = {
  id: number
  customer_name: string
  total_amount: any // Decimal dari Prisma
  items: { quantity: number, product: { name: string } }[]
}

export default function FulfillDialog({ order, isReady }: { order: OrderData, isReady: boolean }) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleFulfill = async (status: "COMPLETED" | "PENDING") => {
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append("orderId", order.id.toString())
      formData.append("status", status)
      
      await fulfillPreOrder(formData)
      setOpen(false)
    } catch (error) {
      alert("Gagal memproses: " + error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm" 
          className={`h-9 shadow-sm ${isReady ? 'bg-blue-600 hover:bg-blue-700' : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed hover:bg-slate-100'}`}
          disabled={!isReady}
        >
          {isReady ? <><Package className="w-4 h-4 mr-2" /> Serahkan</> : 'Belum Siap'}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-slate-700">
            <Package className="w-5 h-5" /> Konfirmasi Serah Terima
          </DialogTitle>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {/* Ringkasan Order */}
          <div className="bg-slate-50 p-4 rounded-lg border space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Pemesan:</span>
              <span className="font-bold text-slate-800">{order.customer_name}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Total Barang:</span>
              <span className="font-medium text-slate-800">
                {order.items.reduce((sum, i) => sum + i.quantity, 0)} kg
              </span>
            </div>
            <div className="border-t border-slate-200 my-2"></div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 font-medium">Total Tagihan:</span>
              <span className="text-xl font-bold text-green-700">
                Rp {Number(order.total_amount).toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          <p className="text-center text-sm text-slate-500 px-4">
            Barang akan dikeluarkan dari stok. Bagaimana status pembayarannya?
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {/* TOMBOL HUTANG */}
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col gap-1 border-orange-200 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-300"
              onClick={() => handleFulfill("PENDING")}
              disabled={loading}
            >
              <Clock className="w-5 h-5 text-orange-500" />
              <span className="font-bold">Hutang / Pending</span>
              <span className="text-[10px] font-normal text-slate-400">Masuk ke Piutang</span>
            </Button>

            {/* TOMBOL LUNAS */}
            <Button 
              variant="outline" 
              className="h-auto py-3 flex flex-col gap-1 border-green-200 hover:bg-green-50 hover:text-green-700 hover:border-green-300"
              onClick={() => handleFulfill("COMPLETED")}
              disabled={loading}
            >
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="font-bold">Lunas (Cash)</span>
              <span className="text-[10px] font-normal text-slate-400">Masuk ke Omzet</span>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}