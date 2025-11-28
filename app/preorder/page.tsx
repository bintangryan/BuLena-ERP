import { prisma } from "@/lib/prisma"
import PreOrderForm from "./form"
import PreOrderPeriodView from "./weekly-view" 
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Package, AlertCircle, CheckCircle2 } from "lucide-react"

export default async function PreOrderPage() {
  // 1. Ambil semua produk
  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' }
  })
  
  // 2. Ambil Pesanan PRE_ORDER
  const preOrders = await prisma.order.findMany({
    where: { status: "PRE_ORDER" },
    orderBy: { due_date: 'asc' }, 
    include: { items: { include: { product: true } } }
  })

  // 3. LOGIC HITUNG DETAIL (Sama dengan Halaman Produksi)
  const productStats = products.map(product => {
    // Hitung total pesanan untuk produk ini
    const totalOrdered = preOrders.reduce((sum, order) => {
      const item = order.items.find(i => i.product_id === product.id)
      return sum + (item ? item.quantity : 0)
    }, 0)

    const currentStock = product.current_stock
    
    // Hitung kekurangan (Shortage)
    const shortage = Math.max(0, totalOrdered - currentStock)

    return {
      id: product.id,
      name: product.name,
      totalOrdered,
      currentStock,
      shortage
    }
  })

  // Urutkan biar yang KURANG (Shortage > 0) muncul paling kiri
  productStats.sort((a, b) => b.shortage - a.shortage)

  return (
    <div className="p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-slate-800">Manajemen Pre-Order (PO)</h1>
      </div>

      {/* --- SECTION 1: ANALISA KEBUTUHAN PRODUKSI (Detail) --- */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader className="pb-2 border-b bg-slate-50/50">
          <CardTitle className="text-slate-800 flex items-center gap-2 text-lg">
            <Package className="w-5 h-5 text-blue-600" /> Status Stok & Hutang Produksi
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {productStats.map((stat) => {
              const isSafe = stat.shortage === 0
              const hasOrder = stat.totalOrdered > 0

              return (
                <div 
                  key={stat.id} 
                  className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                    !hasOrder && isSafe
                      ? 'bg-slate-50 border-slate-100 opacity-60' // Aman & Sepi
                      : isSafe
                        ? 'bg-green-50 border-green-200 ring-1 ring-green-100' // Ada order tapi stok aman
                        : 'bg-white border-red-200 ring-1 ring-red-100 shadow-sm' // DARURAT: Stok Kurang
                  }`}
                >
                  {/* Header Nama */}
                  <div className="mb-3">
                    <div className="text-xs font-bold uppercase text-slate-500 leading-tight truncate" title={stat.name}>
                      {stat.name}
                    </div>
                  </div>

                  {/* Detail Angka */}
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 text-xs">Total PO:</span>
                      <span className="font-semibold text-slate-700">{stat.totalOrdered} kg</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 text-xs">Stok Gudang:</span>
                      <span className="font-semibold text-blue-600">{stat.currentStock} kg</span>
                    </div>
                  </div>

                  {/* Divider */}
                  <div className="my-3 border-t border-dashed border-slate-300"></div>

                  {/* Footer Kekurangan */}
                  <div className="flex justify-between items-end">
                    <span className="text-xs font-bold text-slate-400">KURANG:</span>
                    <div className={`text-xl font-bold leading-none ${isSafe ? 'text-green-600' : 'text-red-600'}`}>
                      {stat.shortage} <span className="text-xs font-normal text-slate-400">kg</span>
                    </div>
                  </div>

                  {/* Indikator Ikon Pojok */}
                  <div className="absolute top-2 right-2">
                    {isSafe ? (
                      <CheckCircle2 className={`w-4 h-4 ${hasOrder ? 'text-green-500' : 'text-slate-300'}`} />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-500 animate-pulse" />
                    )}
                  </div>

                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
      {/* --------------------------------------------------------- */}

      {/* SECTION 2: LAYOUT 2 KOLOM */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KIRI: INPUT PO */}
        <div className="lg:col-span-1">
          <div className="sticky top-8">
            <PreOrderForm products={products} />
          </div>
        </div>

        {/* KANAN: JADWAL PERIODIK */}
        <div className="lg:col-span-2">
          <PreOrderPeriodView orders={preOrders} products={products} />
        </div>

      </div>
    </div>
  )
}