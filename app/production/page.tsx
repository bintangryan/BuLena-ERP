import { prisma } from "@/lib/prisma"
import { createBatch } from "@/app/actions/production"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table"
import { Package, AlertCircle, CheckCircle2 } from "lucide-react"

export default async function ProductionPage() {
  // 1. Ambil data produk (urut abjad)
  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' }
  })
  
  // 2. Ambil History Batch
  const batches = await prisma.productionBatch.findMany({
    orderBy: { date: 'desc' },
    include: { product: true },
    take: 20
  })

  // 3. Ambil Pesanan PRE_ORDER
  const preOrders = await prisma.order.findMany({
    where: { status: "PRE_ORDER" },
    include: { items: true }
  })

  // 4. LOGIC HITUNG DETAIL (PESANAN VS STOK)
  const productStats = products.map(product => {
    // Hitung total pesanan untuk produk ini dari semua PO aktif
    const totalOrdered = preOrders.reduce((sum, order) => {
      const item = order.items.find(i => i.product_id === product.id)
      return sum + (item ? item.quantity : 0)
    }, 0)

    const currentStock = product.current_stock
    
    // Hitung kekurangan (Kalau stok cukup, kekurangan 0)
    const shortage = Math.max(0, totalOrdered - currentStock)

    return {
      id: product.id,
      name: product.name,
      totalOrdered,
      currentStock,
      shortage
    }
  })

  // Filter biar yang tampil di atas cuma yang ada aktivitasnya (Pesanan > 0 atau Stok > 0)
  // Atau tampilkan semua juga boleh, tapi kita sort biar yang KURANG (Shortage > 0) paling kiri
  productStats.sort((a, b) => b.shortage - a.shortage)

  return (
    <div className="p-10 space-y-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800">Pencatatan Produksi (Dapur)</h1>

      {/* --- SECTION 1: ANALISA KEBUTUHAN PRODUKSI --- */}
      <Card className="bg-white border-slate-200 shadow-sm">
        <CardHeader className="pb-2 border-b bg-slate-50/50">
          <CardTitle className="text-slate-800 flex items-center gap-2 text-lg">
            <Package className="w-5 h-5 text-blue-600" /> Analisa Kebutuhan Produksi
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
                      ? 'bg-slate-50 border-slate-100 opacity-60' // Gak ada order & aman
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM 1: FORM INPUT BATCH */}
        <Card className="lg:col-span-1 h-fit border-orange-200 bg-orange-50/30">
          <CardHeader>
            <CardTitle className="text-orange-700">Input Hasil Masak</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createBatch} className="flex flex-col gap-4">
              
              <div className="space-y-2">
                <label className="text-sm font-semibold">Produk yg Dimasak</label>
                <select 
                  name="productId" 
                  className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                  required
                >
                  <option value="">-- Pilih Produk --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Tanggal Produksi</label>
                <Input name="date" type="date" className="bg-white" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Total Modal (Rp)</label>
                  <Input name="cost" type="number" placeholder="500000" className="bg-white" required />
                  <p className="text-[10px] text-gray-500">Total belanja bahan hari ini</p>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold">Hasil Jadi (kg)</label>
                  <Input name="output" type="number" step="0.1" placeholder="10" className="bg-white" required />
                </div>
              </div>

              <Button type="submit" className="w-full mt-2 bg-orange-600 hover:bg-orange-700">
                Simpan Batch
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* KOLOM 2: TABEL HISTORY */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Riwayat Batch Terakhir</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Produk</TableHead>
                  <TableHead className="text-right">Modal</TableHead>
                  <TableHead className="text-right">Hasil</TableHead>
                  <TableHead className="text-right">HPP / kg</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {batches.map((batch) => {
                  const hpp = Number(batch.production_cost) / batch.output_quantity
                  
                  return (
                    <TableRow key={batch.id}>
                      <TableCell>{batch.date.toLocaleDateString()}</TableCell>
                      <TableCell className="font-medium">{batch.product.name}</TableCell>
                      <TableCell className="text-right">Rp {Number(batch.production_cost).toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-right font-bold text-green-600">
                        {batch.output_quantity} kg
                      </TableCell>
                      <TableCell className="text-right text-gray-500 text-xs">
                        Rp {Math.round(hpp).toLocaleString('id-ID')}
                      </TableCell>
                    </TableRow>
                  )
                })}
                {batches.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                      Belum ada data produksi.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}