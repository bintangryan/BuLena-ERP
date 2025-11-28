import { prisma } from "@/lib/prisma"
import { createExpense } from "@/app/actions/finance"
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
import { 
  Wallet, 
  Zap,      // Ikon Listrik/Operasional
  Users,    // Ikon Pegawai
  Megaphone,// Ikon Marketing
  Layers,   // Ikon Lainnya
  ArrowUpRight
} from "lucide-react"

export default async function FinancePage() {
  // 1. Ambil Data Pengeluaran
  const expenses = await prisma.expense.findMany({
    orderBy: { date: 'desc' }
  })

  // 2. LOGIC GROUPING & SUM PER KATEGORI
  // Inisialisasi struktur data untuk statistik
  const stats = {
    OPERATIONAL: { label: "Operasional (Listrik/Air)", amount: 0, icon: Zap, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
    SALARY:      { label: "Gaji Pegawai", amount: 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
    MARKETING:   { label: "Marketing & Promo", amount: 0, icon: Megaphone, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
    OTHER:       { label: "Lain-lain", amount: 0, icon: Layers, color: "text-slate-600", bg: "bg-slate-50", border: "border-slate-200" },
  }

  // Loop dan hitung total
  expenses.forEach(exp => {
    // Pastikan kategori ada di mapping stats (jaga-jaga kalau ada enum baru)
    const key = exp.category as keyof typeof stats
    if (stats[key]) {
      stats[key].amount += Number(exp.amount)
    }
  })

  // Hitung Total Keseluruhan
  const totalExpense = expenses.reduce((sum, item) => sum + Number(item.amount), 0)

  return (
    <div className="p-10 space-y-8 max-w-6xl mx-auto">
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold text-slate-800">Manajemen Keuangan</h1>
        <p className="text-slate-500">Catat dan pantau arus kas keluar operasional.</p>
      </div>

      {/* --- SECTION 1: KARTU RINGKASAN KATEGORI --- */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Render Kartu secara Dinamis dari Object stats */}
        {Object.entries(stats).map(([key, data]) => {
          const Icon = data.icon
          return (
            <Card key={key} className={`shadow-sm ${data.bg} ${data.border}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className={`text-xs font-bold uppercase tracking-wider ${data.color}`}>
                  {key}
                </CardTitle>
                <Icon className={`h-4 w-4 ${data.color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${data.color}`}>
                  Rp {data.amount.toLocaleString('id-ID')}
                </div>
                <p className="text-xs text-slate-500 mt-1">{data.label}</p>
              </CardContent>
            </Card>
          )
        })}

      </div>

      {/* SECTION 2: TOTAL BESAR (HEADLINE) */}
      <Card className="bg-slate-900 text-white shadow-md border-none">
        <CardContent className="flex items-center justify-between p-6">
          <div>
            <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">Total Pengeluaran Tercatat</p>
            <div className="text-4xl font-bold mt-1">Rp {totalExpense.toLocaleString('id-ID')}</div>
          </div>
          <div className="h-12 w-12 rounded-full bg-slate-800 flex items-center justify-center">
            <ArrowUpRight className="h-6 w-6 text-red-400" />
          </div>
        </CardContent>
      </Card>

      {/* --- SECTION 3: FORM & TABEL --- */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* FORM INPUT BIAYA */}
        <Card className="md:col-span-1 h-fit border-red-200 shadow-sm">
          <CardHeader className="bg-red-50/50 border-b border-red-100">
            <CardTitle className="text-red-700 flex items-center gap-2">
              <Wallet className="w-5 h-5" /> Catat Pengeluaran Baru
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <form action={createExpense} className="flex flex-col gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Nama Pengeluaran</label>
                <Input name="name" placeholder="Cth: Token Listrik" required />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Kategori</label>
                <select 
                  name="category" 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="OPERATIONAL">⚡ Operasional (Listrik/Air)</option>
                  <option value="SALARY">👥 Gaji Pegawai</option>
                  <option value="MARKETING">📣 Marketing & Iklan</option>
                  <option value="OTHER">📦 Lain-lain</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700">Jumlah (Rp)</label>
                <Input name="amount" type="number" placeholder="0" required />
              </div>

              <Button type="submit" className="w-full mt-2 bg-red-600 hover:bg-red-700">
                Simpan Pengeluaran
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* TABEL DATA */}
        <Card className="md:col-span-2 shadow-sm border-slate-200">
          <CardHeader className="border-b bg-slate-50/50">
            <CardTitle>Riwayat Transaksi</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right pr-6">Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {expenses.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50">
                    <TableCell className="pl-6 text-slate-500 font-mono text-xs">
                      {item.date.toLocaleDateString('id-ID')}
                    </TableCell>
                    <TableCell className="font-medium text-slate-700">{item.name}</TableCell>
                    <TableCell>
                      <span className={`text-[10px] font-bold px-2 py-1 rounded border ${
                        item.category === 'SALARY' ? 'bg-blue-50 text-blue-700 border-blue-100' :
                        item.category === 'OPERATIONAL' ? 'bg-orange-50 text-orange-700 border-orange-100' :
                        item.category === 'MARKETING' ? 'bg-purple-50 text-purple-700 border-purple-100' :
                        'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {item.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-6 text-red-600 font-bold">
                      - Rp {Number(item.amount).toLocaleString('id-ID')}
                    </TableCell>
                  </TableRow>
                ))}
                
                {expenses.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-12 text-slate-400 italic">
                      Belum ada pengeluaran tercatat.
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