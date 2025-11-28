'use client'

import { useRouter, useSearchParams } from "next/navigation"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function DashboardFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Ambil bulan dari URL atau default ke bulan ini (YYYY-MM)
  const currentMonth = searchParams.get("month") || new Date().toISOString().slice(0, 7)

  const handleMonthChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("month", value)
    router.push(`/?${params.toString()}`) // Refresh halaman dengan parameter baru
  }

  // Generate list 12 bulan ke belakang buat opsi dropdown
  const months = []
  for (let i = 0; i < 12; i++) {
    const date = new Date()
    date.setMonth(date.getMonth() - i)
    const value = date.toISOString().slice(0, 7) // "2025-11"
    const label = date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) // "November 2025"
    months.push({ value, label })
  }

  return (
    <div className="flex items-center gap-2 bg-white p-1 rounded-lg border shadow-sm">
      <span className="text-xs font-semibold text-slate-500 pl-2">Periode:</span>
      <Select value={currentMonth} onValueChange={handleMonthChange}>
        <SelectTrigger className="w-[180px] h-8 border-none bg-transparent focus:ring-0 text-sm font-bold text-slate-700">
          <SelectValue placeholder="Pilih Bulan" />
        </SelectTrigger>
        <SelectContent>
          {months.map((m) => (
            <SelectItem key={m.value} value={m.value}>
              {m.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}