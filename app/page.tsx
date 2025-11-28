import { prisma } from "@/lib/prisma"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  DollarSign, 
  TrendingDown, 
  TrendingUp, 
  Package, 
  AlertTriangle,
  ShoppingCart,
  ChefHat,
  Clock,
  CalendarClock,
  Zap,
  Users,
  Megaphone,
  Layers,
  Factory
} from "lucide-react"
import Link from "next/link"
import DashboardFilter from "@/components/dashboard-filter"

export default async function Dashboard({ searchParams }: { searchParams: { month?: string } }) {
  // --- 1. FILTER TANGGAL ---
  const selectedMonth = searchParams?.month || new Date().toISOString().slice(0, 7)
  const startDate = new Date(`${selectedMonth}-01T00:00:00.000Z`)
  const endDate = new Date(new Date(startDate).setMonth(startDate.getMonth() + 1)) 
  const dateFilter = { gte: startDate, lt: endDate }

  // --- 2. FETCH DATA KEUANGAN ---
  
  // A. PENDAPATAN & TOTAL TERJUAL
  const completedOrders = await prisma.order.findMany({
    where: { status: "COMPLETED", order_date: dateFilter },
    include: { items: { include: { product: true } } }
  })
  
  const revenue = completedOrders.reduce((sum, o) => sum + Number(o.total_amount), 0)
  
  let totalSoldKg = 0
  const salesByProduct: Record<string, number> = {}
  
  completedOrders.forEach(order => {
    order.items.forEach(item => {
      totalSoldKg += item.quantity
      const name = item.product.name
      if (!salesByProduct[name]) salesByProduct[name] = 0
      salesByProduct[name] += item.quantity
    })
  })

  // B. PENGELUARAN
  const expenses = await prisma.expense.findMany({ where: { date: dateFilter } })
  const expenseStats = { OPERATIONAL: 0, SALARY: 0, MARKETING: 0, OTHER: 0 }
  let totalFinanceExpense = 0
  
  expenses.forEach(e => {
    const amount = Number(e.amount)
    totalFinanceExpense += amount
    const cat = e.category as keyof typeof expenseStats
    if (expenseStats[cat] !== undefined) expenseStats[cat] += amount
    else expenseStats.OTHER += amount
  })

  // C. DATA PRODUKSI
  const productionBatches = await prisma.productionBatch.findMany({
    where: { date: dateFilter },
    include: { product: true }
  })
  
  let productionModal = 0
  let totalOutputKg = 0
  let productionValue = 0 

  const productionOutputByProduct: Record<string, number> = {}

  productionBatches.forEach(batch => {
    productionModal += Number(batch.production_cost)
    totalOutputKg += batch.output_quantity
    productionValue += (batch.output_quantity * Number(batch.product.selling_price))

    const name = batch.product.name
    if (!productionOutputByProduct[name]) productionOutputByProduct[name] = 0
    productionOutputByProduct[name] += batch.output_quantity
  })

  const allProductNames = new Set([
    ...Object.keys(productionOutputByProduct), 
    ...Object.keys(salesByProduct)
  ])
  
  const productPerformance = Array.from(allProductNames).map(name => ({
    name,
    produced: productionOutputByProduct[name] || 0,
    sold: salesByProduct[name] || 0
  })).sort((a, b) => b.produced - a.produced)
  
  const totalExpense = totalFinanceExpense + productionModal
  const netProfit = revenue - totalExpense

  // D. DATA PO & PIUTANG
  const preOrders = await prisma.order.findMany({ 
    where: { status: "PRE_ORDER", order_date: dateFilter },
    include: { items: { include: { product: true } } }
  })
  const potentialRevenue = preOrders.reduce((sum, o) => sum + Number(o.total_amount), 0)

  const pendingOrders = await prisma.order.findMany({ 
    where: { status: "PENDING", order_date: dateFilter } 
  })
  const pendingRevenue = pendingOrders.reduce((sum, o) => sum + Number(o.total_amount), 0)

  // --- 3. DATA HUTANG PRODUKSI ---
  const allActivePreOrders = await prisma.order.findMany({ 
    where: { status: "PRE_ORDER" }, 
    include: { items: { include: { product: true } } } 
  })
  let totalProductionDebt = 0
  allActivePreOrders.forEach(order => {
    order.items.forEach(item => {
      totalProductionDebt += Math.max(0, item.quantity - item.product.current_stock)
    })
  })

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto bg-slate-50/50 min-h-screen">
      
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard Owner</h1>
          <p className="text-slate-500 mt-1">
            Laporan Periode: <span className="font-bold text-blue-600">{new Date(startDate).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</span>
          </p>
        </div>
        <div className="flex gap-2 items-center">
          <DashboardFilter />
          <Link href="/sales">
            <Button className="bg-blue-600 hover:bg-blue-700 shadow-sm h-10">
              <ShoppingCart className="w-4 h-4 mr-2" /> Kasir
            </Button>
          </Link>
        </div>
      </div>
      
      {/* --- ROW 1: FINANCIAL OVERVIEW (5 KOLOM) --- */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="border-green-100 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex justify-between mb-3">
              <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200 px-2">Cash Masuk</Badge>
              <DollarSign className="h-4 w-4 text-green-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800">Rp {revenue.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-green-600 mt-1 flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> Transaksi Selesai
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-100 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex justify-between mb-3">
              <Badge variant="outline" className="text-red-600 bg-red-50 border-red-200 px-2">Total Beban</Badge>
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800">Rp {totalExpense.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-red-600 mt-1">(Ops + Modal Produksi)</div>
          </CardContent>
        </Card>

        <Card className="border-blue-100 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex justify-between mb-3">
              <Badge variant="outline" className="text-blue-600 bg-blue-50 border-blue-200 px-2">Potensi PO</Badge>
              <CalendarClock className="h-4 w-4 text-blue-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800">Rp {potentialRevenue.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-blue-600 mt-1">Pesanan belum diproses</div>
          </CardContent>
        </Card>

        <Card className="border-orange-100 bg-white shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-5">
            <div className="flex justify-between mb-3">
              <Badge variant="outline" className="text-orange-600 bg-orange-50 border-orange-200 px-2">Piutang Cust.</Badge>
              <Clock className="h-4 w-4 text-orange-600" />
            </div>
            <div className="text-2xl font-bold text-slate-800">Rp {pendingRevenue.toLocaleString('id-ID')}</div>
            <div className="text-[10px] text-orange-600 mt-1">Barang keluar, belum bayar</div>
          </CardContent>
        </Card>

        <Card className="border-slate-800 bg-slate-900 text-white shadow-lg hover:shadow-xl transition-shadow relative overflow-hidden">
          <CardContent className="p-5 relative z-10">
            <div className="flex justify-between mb-3">
              <span className="text-xs font-bold bg-slate-700 px-2 py-1 rounded text-slate-200">NET PROFIT</span>
            </div>
            <div className={`text-2xl font-bold ${netProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              Rp {netProfit.toLocaleString('id-ID')}
            </div>
            <div className="text-[10px] text-slate-400 mt-1">Omzet - Total Beban</div>
          </CardContent>
        </Card>
      </div>

      {/* --- ROW 2: DETAIL BREAKDOWN (GRID 5 KOLOM BIAR SEJAJAR ATAS) --- */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        
        {/* KIRI: DETAIL PRODUKSI (LEBAR 3 KOLOM) -> Sejajar dengan Omzet s/d PO */}
        <Card className="shadow-sm border-slate-200 h-full lg:col-span-3">
          <CardHeader className="pb-3 border-b bg-slate-50/50">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-700">
              <ChefHat className="w-5 h-5 text-blue-500" /> Output Produksi (Dapur)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            
            {/* STATISTIK UTAMA (3 KOLOM) */}
            <div className="grid grid-cols-3 gap-4 mb-6 text-center divide-x divide-slate-100">
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Fisik</span>
                <div className="text-xl font-bold text-slate-800 mt-1">
                  {totalOutputKg.toLocaleString('id-ID')} <span className="text-xs font-normal text-slate-400">kg</span>
                </div>
              </div>
              
              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Nilai Jual</span>
                <div className="text-xl font-bold text-blue-600 mt-1">
                  Rp {productionValue.toLocaleString('id-ID')}
                </div>
                <div className="text-[9px] text-slate-400">Est. Omzet</div>
              </div>

              <div className="flex flex-col items-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Modal</span>
                <div className="text-xl font-bold text-red-600 mt-1">
                  Rp {productionModal.toLocaleString('id-ID')}
                </div>
                <div className="text-[9px] text-slate-400">Biaya Bahan</div>
              </div>
            </div>

            {/* LIST DETAIL PER PRODUK (GRID 3 KOLOM BIAR MUAT BANYAK) */}
            <div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Rincian per Produk:</p>
              
              {productPerformance.length === 0 ? <p className="text-sm italic text-slate-400">Belum ada aktivitas produksi/penjualan.</p> : 
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {productPerformance.map((item) => (
                    <div key={item.name} className="flex flex-col p-3 bg-slate-50 rounded-lg border border-slate-100">
                      <div className="flex items-center gap-2 mb-2">
                        <Factory className="w-3 h-3 text-slate-400" />
                        <span className="font-medium text-slate-700 text-xs truncate" title={item.name}>{item.name}</span>
                      </div>
                      
                      <div className="flex justify-between items-end">
                        <div>
                          <div className="text-[10px] text-slate-400 uppercase">Prod</div>
                          <div className="text-sm font-bold text-slate-800">{item.produced} <span className="text-[10px] font-normal">kg</span></div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-green-600 uppercase font-bold">Jual</div>
                          <div className="text-sm font-bold text-green-700">{item.sold} <span className="text-[10px] font-normal">kg</span></div>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div 
                          className="bg-green-500 h-full rounded-full" 
                          style={{ width: item.produced > 0 ? `${Math.min((item.sold / item.produced) * 100, 100)}%` : '0%' }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              }
            </div>
          </CardContent>
        </Card>

        {/* KANAN: DETAIL PENGELUARAN (LEBAR 2 KOLOM) -> Sejajar dengan Piutang + Profit */}
        <Card className="shadow-sm border-slate-200 h-full lg:col-span-2">
          <CardHeader className="pb-3 border-b bg-slate-50/50">
            <CardTitle className="text-base font-bold flex items-center gap-2 text-slate-700">
              <TrendingDown className="w-5 h-5 text-red-500" /> Rincian Beban Operasional
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-sm text-slate-500">Total Biaya (Non-Produksi)</p>
                <div className="text-3xl font-bold text-slate-800">Rp {totalFinanceExpense.toLocaleString('id-ID')}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border bg-orange-50 border-orange-100">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-orange-600" />
                  <span className="text-xs font-bold text-orange-700 uppercase">Operasional</span>
                </div>
                <div className="text-lg font-bold text-slate-800">Rp {expenseStats.OPERATIONAL.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-slate-500">Listrik, Air, Gas</div>
              </div>

              <div className="p-4 rounded-xl border bg-blue-50 border-blue-100">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-xs font-bold text-blue-700 uppercase">Gaji Pegawai</span>
                </div>
                <div className="text-lg font-bold text-slate-800">Rp {expenseStats.SALARY.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-slate-500">Upah & Bonus</div>
              </div>

              <div className="p-4 rounded-xl border bg-purple-50 border-purple-100">
                <div className="flex items-center gap-2 mb-2">
                  <Megaphone className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-bold text-purple-700 uppercase">Marketing</span>
                </div>
                <div className="text-lg font-bold text-slate-800">Rp {expenseStats.MARKETING.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-slate-500">Iklan & Promo</div>
              </div>

              <div className="p-4 rounded-xl border bg-slate-50 border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <Layers className="w-4 h-4 text-slate-600" />
                  <span className="text-xs font-bold text-slate-700 uppercase">Lain-lain</span>
                </div>
                <div className="text-lg font-bold text-slate-800">Rp {expenseStats.OTHER.toLocaleString('id-ID')}</div>
                <div className="text-[10px] text-slate-500">Biaya tak terduga</div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* ROW 3: FOOTER ALERT (HUTANG PRODUKSI) */}
      {totalProductionDebt > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="bg-yellow-100 p-2 rounded-full"><AlertTriangle className="w-5 h-5 text-yellow-700" /></div>
            <div>
              <h4 className="font-bold text-yellow-900">Perhatian: Hutang Produksi</h4>
              <p className="text-sm text-yellow-700">Masih ada <span className="font-bold">{totalProductionDebt} kg</span> pesanan Pre-Order yang harus dimasak segera.</p>
            </div>
          </div>
          <Link href="/production">
            <Button size="sm" variant="outline" className="border-yellow-300 text-yellow-800 hover:bg-yellow-100">
              Lihat Jadwal Masak &rarr;
            </Button>
          </Link>
        </div>
      )}

    </div>
  )
}