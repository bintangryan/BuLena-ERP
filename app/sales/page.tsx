import { prisma } from "@/lib/prisma"
import OrderForm from "./order-form"
import SalesHistory from "./sales-history" // Import komponen history interaktif

export default async function SalesPage() {
  // 1. Ambil Produk untuk Dropdown Kasir
  const products = await prisma.product.findMany({
    orderBy: { name: 'asc' }
  })
  
  // 2. Ambil Riwayat Order (Maksimal 100 terakhir biar ringan)
  const orders = await prisma.order.findMany({
    orderBy: { order_date: 'desc' },
    include: { 
      items: { 
        include: { product: true } 
      } 
    },
    take: 100 
  })

  return (
    <div className="p-10 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-800">Penjualan & Kasir</h1>
        <p className="text-slate-500">Input penjualan harian dan kelola status pembayaran.</p>
      </div>

      {/* LAYOUT 2 KOLOM (Grid) */}
      {/* lg:grid-cols-3 artinya di laptop dibagi 3 grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KOLOM KIRI: FORM KASIR (Makan 1 Grid / 33% Lebar) */}
        <div className="lg:col-span-1">
          <div className="sticky top-8"> {/* Biar form tetep nempel pas scroll */}
            <OrderForm products={products} />
          </div>
        </div>

        {/* KOLOM KANAN: HISTORY TRANSAKSI (Makan 2 Grid / 66% Lebar) */}
        <div className="lg:col-span-2 h-full min-h-[500px]">
          {/* Kirim data orders ke komponen Client Side */}
          <SalesHistory orders={orders} />
        </div>

      </div>
    </div>
  )
}