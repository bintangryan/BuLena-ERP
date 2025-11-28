'use client'

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  ChevronLeft, 
  ChevronRight, 
  CalendarDays, 
  Package, 
  ChevronDown, 
  ChevronRight as ChevronRightIcon,
  Search,
  X,
  Calendar,
  AlertCircle
} from "lucide-react"
import EditOrderDialog from "./edit-dialog"
import FulfillDialog from "./fulfill-dialog" // Komponen Dialog Serah Terima

// --- TIPE DATA ---
type OrderWithItems = {
  id: number
  customer_name: string
  due_date: Date | null
  total_amount: any // Decimal
  items: {
    product: { id: number, name: string, selling_price: any, current_stock: number }
    quantity: number
  }[]
}

// --- HELPER: CEK STOK ---
const checkAvailability = (items: OrderWithItems['items']) => {
  let isReady = true
  items.forEach(item => {
    if (item.product.current_stock < item.quantity) {
      isReady = false
    }
  })
  return { isReady }
}

// --- COMPONENT 1: KARTU ORDER (ITEM PALING BAWAH) ---
const OrderCard = ({ order, products, showDate = false }: { order: OrderWithItems, products: any[], showDate?: boolean }) => {
  const { isReady } = checkAvailability(order.items)

  // Format tanggal untuk badge (Misal: "10 Nov 2025")
  const dateLabel = order.due_date 
    ? new Date(order.due_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    : '-'

  return (
    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-all hover:border-blue-300 hover:shadow-md">
      
      {/* Detail Order */}
      <div>
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className="text-xs text-slate-400">#{order.id}</span>
          
          {/* Tampilkan tanggal jika diminta (misal hasil search) */}
          {showDate && (
            <Badge variant="secondary" className="text-[10px] h-5 px-1.5 flex gap-1 bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200">
              <Calendar className="w-3 h-3" /> {dateLabel}
            </Badge>
          )}

          {!isReady && (
            <Badge variant="destructive" className="text-[10px] h-5 px-1.5 flex gap-1 bg-red-600 hover:bg-red-700">
              <AlertCircle className="w-3 h-3" /> Stok Kurang
            </Badge>
          )}
        </div>

        <div className="font-bold text-slate-800 text-lg">{order.customer_name}</div>
        
        <ul className="mt-2 space-y-1">
          {order.items.map((item, i) => {
            const isItemShort = item.product.current_stock < item.quantity
            return (
              <li key={i} className="text-sm flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${isItemShort ? 'bg-red-500' : 'bg-green-500'}`}></span>
                <span className={isItemShort ? 'text-red-700 font-medium' : 'text-slate-600'}>
                  {item.product.name} <strong>({item.quantity} kg)</strong>
                </span>
                {isItemShort && <span className="text-[10px] text-red-500">(Sisa Gudang: {item.product.current_stock})</span>}
              </li>
            )
          })}
        </ul>
      </div>

      {/* Tombol Aksi */}
      <div className="flex items-center gap-2">
        {/* 1. Tombol Edit (Popup) */}
        <EditOrderDialog order={order} products={products} />
        
        {/* 2. Tombol Serahkan (Popup Konfirmasi Pembayaran) */}
        <FulfillDialog order={order} isReady={isReady} />
      </div>
    </div>
  )
}

// --- COMPONENT 2: ACCORDION TANGGAL (LEVEL TENGAH) ---
const DateAccordion = ({ dateKey, orders, products }: { dateKey: string, orders: OrderWithItems[], products: any[] }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dateObj = new Date(dateKey)
  const isToday = new Date().toDateString() === dateObj.toDateString()
  
  const allReady = orders.every(o => checkAvailability(o.items).isReady)

  return (
    <div className={`border rounded-lg bg-white transition-all ${isOpen ? 'ring-1 ring-slate-300 shadow-sm' : 'hover:border-blue-300'}`}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3"
      >
        <div className="flex items-center gap-3">
            {/* Kotak Tanggal Kecil */}
            <div className={`flex flex-col items-center justify-center w-10 h-10 rounded-lg border ${isToday ? 'bg-blue-600 border-blue-600 text-white' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                <span className="text-[8px] uppercase font-bold leading-none">{dateObj.toLocaleDateString('id-ID', { month: 'short' })}</span>
                <span className="text-lg font-bold leading-none mt-0.5">{dateObj.getDate()}</span>
            </div>
            
            <div className="text-left">
                <div className="font-bold text-slate-700 text-sm flex items-center gap-2">
                    {dateObj.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric' })}
                    {isToday && <Badge className="h-4 px-1 text-[9px] bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200 shadow-none">HARI INI</Badge>}
                </div>
                <div className="text-xs text-slate-500">
                    {orders.length} Pesanan {allReady ? <span className="text-green-600 font-medium ml-1">● Ready</span> : <span className="text-red-500 font-medium ml-1">● Kurang</span>}
                </div>
            </div>
        </div>

        {isOpen ? <ChevronDown className="w-4 h-4 text-slate-400"/> : <ChevronRightIcon className="w-4 h-4 text-slate-400"/>}
      </button>

      {/* List Order di dalam Tanggal */}
      {isOpen && (
        <div className="p-3 pt-0 space-y-3 animate-in slide-in-from-top-1 duration-200">
            <div className="h-px bg-slate-100 mb-3"></div>
            {orders.map(order => (
                <OrderCard key={order.id} order={order} products={products} showDate={false} />
            ))}
        </div>
      )}
    </div>
  )
}

// --- COMPONENT UTAMA: VIEW PERIODE & SEARCH ---
export default function PreOrderPeriodView({ orders, products }: { orders: OrderWithItems[], products: any[] }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [openPeriod, setOpenPeriod] = useState<number | null>(Math.ceil(new Date().getDate() / 7))
  const [searchQuery, setSearchQuery] = useState("")

  // Navigasi Bulan
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
    setOpenPeriod(null) 
  }
  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
    setOpenPeriod(null)
  }

  // Search Logic
  const searchResults = searchQuery 
    ? orders.filter(o => o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()))
    : []

  // Grouping Logic
  const getPeriodIndex = (date: Date) => Math.ceil(date.getDate() / 7)

  const getPeriodRange = (periodNum: number) => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate()
    const startDay = (periodNum - 1) * 7 + 1
    const endDay = Math.min(startDay + 6, lastDayOfMonth)
    if (startDay > lastDayOfMonth) return null
    return { 
      start: new Date(year, month, startDay), 
      end: new Date(year, month, endDay) 
    }
  }

  const monthlyOrders = orders.filter(o => {
    if (!o.due_date) return false
    const d = new Date(o.due_date)
    return d.getMonth() === currentDate.getMonth() && d.getFullYear() === currentDate.getFullYear()
  })

  const periodData: Record<number, OrderWithItems[]> = {}
  monthlyOrders.forEach(order => {
    const pIndex = getPeriodIndex(new Date(order.due_date!))
    if (!periodData[pIndex]) periodData[pIndex] = []
    periodData[pIndex].push(order)
  })

  const periodsArray = [1, 2, 3, 4, 5]

  return (
    <div className="space-y-6">
      
      {/* HEADER: SEARCH & NAVIGASI */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border shadow-sm">
        <div className="relative w-full md:w-64">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Cari nama pemesan..." 
            className="pl-9 bg-slate-50 border-slate-200 focus:bg-white transition"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {!searchQuery && (
          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
            <Button variant="outline" size="icon" onClick={prevMonth}><ChevronLeft className="w-5 h-5" /></Button>
            <div className="text-center min-w-[140px]">
              <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Jadwal Produksi</div>
              <div className="text-lg font-bold text-slate-800 flex items-center gap-2 justify-center">
                <CalendarDays className="w-5 h-5 text-blue-600" />
                {currentDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </div>
            </div>
            <Button variant="outline" size="icon" onClick={nextMonth}><ChevronRight className="w-5 h-5" /></Button>
          </div>
        )}
      </div>

      {/* KONTEN UTAMA */}
      {searchQuery ? (
        // MODE SEARCH
        <div className="space-y-3 animate-in fade-in duration-300">
          {searchResults.length === 0 ? (
             <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl">
               <Package className="w-10 h-10 text-slate-300 mx-auto mb-2" />
               <p className="text-slate-500">Tidak ditemukan.</p>
             </div>
          ) : (
             searchResults.map(order => <OrderCard key={order.id} order={order} products={products} showDate={true} />)
          )}
        </div>
      ) : (
        // MODE JADWAL
        <div className="space-y-3">
          {periodsArray.map((periodNum) => {
            const range = getPeriodRange(periodNum)
            if (!range) return null 

            const periodOrders = periodData[periodNum] || []
            const isOpen = openPeriod === periodNum
            const hasOrders = periodOrders.length > 0
            const rangeStr = `${range.start.getDate()} - ${range.end.getDate()} ${currentDate.toLocaleDateString('id-ID', { month: 'short' })}`

            // Indikator warna header periode
            const allReady = periodOrders.every(o => checkAvailability(o.items).isReady)

            // Grouping per tanggal
            const ordersByDate: Record<string, OrderWithItems[]> = {}
            periodOrders.forEach(o => {
              const dateKey = new Date(o.due_date!).toISOString().split('T')[0]
              if(!ordersByDate[dateKey]) ordersByDate[dateKey] = []
              ordersByDate[dateKey].push(o)
            })
            const sortedDates = Object.keys(ordersByDate).sort()

            return (
              <div key={periodNum} className={`border rounded-xl bg-white overflow-hidden transition-all ${isOpen ? 'ring-2 ring-blue-100 shadow-md' : 'shadow-sm'}`}>
                
                {/* HEADER PERIODE (Sesi 1, 2, dst) */}
                <button onClick={() => setOpenPeriod(isOpen ? null : periodNum)} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-full flex flex-col items-center justify-center border ${hasOrders ? (allReady ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-red-50 border-red-200 text-red-600') : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                      <span className="text-[9px] font-bold uppercase leading-none opacity-70">Sesi</span>
                      <span className="text-xl font-bold leading-none">{periodNum}</span>
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-800 text-lg">{rangeStr}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        {hasOrders ? (
                          <span className={`${allReady ? 'text-blue-600' : 'text-red-600'} font-bold bg-opacity-10 px-2 py-0.5 rounded-full ${allReady ? 'bg-blue-600' : 'bg-red-600'}`}>
                            {periodOrders.length} Pesanan {allReady ? '✅' : '⚠️'}
                          </span>
                        ) : 'Kosong'}
                      </div>
                    </div>
                  </div>
                  {isOpen ? <ChevronDown className="w-5 h-5 text-slate-400"/> : <ChevronRightIcon className="w-5 h-5 text-slate-400"/>}
                </button>

                {/* ISI PERIODE: LIST TANGGAL (DateAccordion) */}
                {isOpen && (
                  <div className="border-t bg-slate-50/50 p-4 space-y-3">
                    {sortedDates.length === 0 ? (
                      <div className="text-center py-4 text-slate-400 italic text-sm">Tidak ada jadwal.</div>
                    ) : (
                      sortedDates.map(dateKey => (
                        <DateAccordion 
                          key={dateKey} 
                          dateKey={dateKey} 
                          orders={ordersByDate[dateKey]} 
                          products={products} 
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}