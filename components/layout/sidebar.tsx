'use client'

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Package, 
  ChefHat, 
  ShoppingCart, 
  CalendarClock, 
  Wallet,
  Menu,
  X
} from "lucide-react"
import { Button } from "@/components/ui/button"

const menuItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/products", label: "Produk", icon: Package },
  { href: "/production", label: "Dapur", icon: ChefHat },
  { href: "/sales", label: "Kasir", icon: ShoppingCart },
  { href: "/preorder", label: "Pre-Order", icon: CalendarClock },
  { href: "/finance", label: "Keuangan", icon: Wallet },
]

export default function Sidebar() {
  const [isExpanded, setIsExpanded] = useState(false) 
  const pathname = usePathname()

  return (
    <aside 
      className={cn(
        "h-screen bg-white border-r border-slate-200 sticky top-0 transition-all duration-300 flex flex-col z-50 shadow-sm",
        // PERBAIKAN DISINI: Tambahkan overflow-hidden agar tidak ada scrollbar menyamping
        "overflow-x-hidden", 
        isExpanded ? "w-64" : "w-16"
      )}
    >
      {/* HEADER: LOGO & TOGGLE */}
      <div className="h-16 flex items-center justify-center border-b border-slate-100 shrink-0">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-slate-500 hover:text-blue-600"
        >
          {isExpanded ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </Button>
      </div>

      {/* MENU LIST */}
      <nav className="flex-1 py-6 flex flex-col gap-2 px-2 overflow-y-auto overflow-x-hidden">
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          const Icon = item.icon
          
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-blue-50 text-blue-700 font-medium" 
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {/* Ikon */}
              <Icon className={cn(
                "w-5 h-5 flex-shrink-0 transition-colors",
                isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
              )} />
              
              {/* Teks Label */}
              <span className={cn(
                "whitespace-nowrap overflow-hidden transition-all duration-300 origin-left",
                isExpanded ? "w-auto opacity-100 scale-100 ml-2" : "w-0 opacity-0 scale-0"
              )}>
                {item.label}
              </span>

              {/* Tooltip saat Collapsed */}
              {!isExpanded && (
                <div className="absolute left-14 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 whitespace-nowrap shadow-lg">
                  {item.label}
                </div>
              )}
            </Link>
          )
        })}
      </nav>

      {/* FOOTER */}
      <div className="p-4 border-t border-slate-100 flex items-center justify-center shrink-0">
         <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-500">
            A
         </div>
      </div>
    </aside>
  )
}