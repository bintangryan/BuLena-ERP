import { prisma } from "@/lib/prisma"
import { createProduct } from "@/app/actions/product"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Package, DollarSign, Tag, Search } from "lucide-react"
import { EditProductDialog, DeleteProductDialog } from "./product-actions" // Import Komponen Baru

export default async function ProductPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = searchParams?.q || ""

  // 1. Ambil data (Filter by Name if search exists)
  const products = await prisma.product.findMany({
    where: {
      name: { contains: query, mode: 'insensitive' }
    },
    orderBy: { name: 'asc' }
  })

  // LOGIC STATISTIK (Dihitung dari ALL products, bukan yang difilter, biar angkanya tetap global)
  // Kita fetch ulang semua cuma buat statistik (atau bisa dioptimasi, tapi ini aman buat skala kecil)
  const allProducts = await prisma.product.findMany()
  const totalStock = allProducts.reduce((sum, item) => sum + item.current_stock, 0)
  const totalAssetValue = allProducts.reduce((sum, item) => sum + (item.current_stock * Number(item.selling_price)), 0)

  return (
    <div className="p-10 space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Daftar Produk</h1>
          <p className="text-slate-500">Katalog barang yang siap dijual.</p>
        </div>
      </div>

      {/* SECTION 1: KARTU RINGKASAN */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">Total Varian</CardTitle>
            <Tag className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-slate-800">{allProducts.length} SKU</div>
            <p className="text-xs text-slate-500 mt-1">Jenis produk terdaftar</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-blue-200 bg-blue-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Stok Fisik</CardTitle>
            <Package className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-800">
              {totalStock.toLocaleString('id-ID')} <span className="text-sm font-normal">kg</span>
            </div>
            <p className="text-xs text-blue-600 mt-1">Siap dikirim ke pelanggan</p>
          </CardContent>
        </Card>

        <Card className="shadow-sm border-green-200 bg-green-50/50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Estimasi Nilai Stok</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">
              Rp {totalAssetValue.toLocaleString('id-ID')}
            </div>
            <p className="text-xs text-green-600 mt-1">Potensi omzet aset saat ini</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* FORM INPUT BARU */}
        <Card className="md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle>Tambah Produk Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createProduct} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nama Produk</label>
                <Input name="name" placeholder="Contoh: Keripik Bawang Ori" required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Kode (SKU)</label>
                <Input name="sku" placeholder="Contoh: KRIPIK-01" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Harga Jual (Rp)</label>
                <Input name="price" type="number" step="100" placeholder="0" required />
              </div>
              <Button type="submit" className="w-full mt-2 bg-slate-800 hover:bg-slate-900">Simpan Produk</Button>
            </form>
          </CardContent>
        </Card>

        {/* TABEL DATA + SEARCH */}
        <Card className="md:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <CardTitle>Katalog Produk</CardTitle>
              
              {/* SEARCH BAR SEDERHANA (Server Actions via Form GET) */}
              <form className="flex w-full max-w-sm items-center space-x-2">
                <div className="relative w-full">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
                  <Input 
                    name="q" 
                    placeholder="Cari produk..." 
                    className="pl-9 h-9" 
                    defaultValue={query}
                  />
                </div>
              </form>
            </div>
          </CardHeader>
          
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Produk</TableHead>
                  <TableHead>Harga Jual</TableHead>
                  <TableHead className="text-center">Stok</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-slate-400">
                      Tidak ditemukan produk "{query}".
                    </TableCell>
                  </TableRow>
                ) : (
                  products.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium text-slate-800">{item.name}</div>
                        <div className="text-[10px] text-slate-400">{item.sku}</div>
                      </TableCell>
                      <TableCell>Rp {Number(item.selling_price).toLocaleString('id-ID')}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${item.current_stock > 0 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                          {item.current_stock} kg
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1">
                          <EditProductDialog product={item} />
                          <DeleteProductDialog id={item.id} name={item.name} />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}