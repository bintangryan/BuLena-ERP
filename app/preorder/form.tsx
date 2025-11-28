'use client'

import { useState, useRef } from "react"
import { createPreOrder } from "@/app/actions/preorder"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { CalendarPlus, Plus, Trash2 } from "lucide-react"

export default function PreOrderForm({ products }: { products: any[] }) {
  const [cart, setCart] = useState<{ productId: string, qty: number, productName: string }[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [qty, setQty] = useState("")

  const formRef = useRef<HTMLFormElement>(null)

  const addToCart = () => {
    if (!selectedProduct || !qty) return
    const product = products.find(p => p.id.toString() === selectedProduct)
    if (!product) return
    
    const quantityToAdd = parseFloat(qty)

    // --- LOGIC BARU: AKUMULASI QTY ---
    const existingItemIndex = cart.findIndex(item => item.productId === selectedProduct)

    if (existingItemIndex > -1) {
      // Kalau barang sudah ada, update Qty-nya saja
      const newCart = [...cart]
      newCart[existingItemIndex].qty += quantityToAdd
      setCart(newCart)
    } else {
      // Kalau belum ada, masukkan sebagai item baru
      setCart([...cart, {
        productId: selectedProduct,
        qty: quantityToAdd,
        productName: product.name
      }])
    }
    // ---------------------------------
    
    setQty("") 
  }

  const removeItem = (index: number) => {
    const newCart = [...cart]
    newCart.splice(index, 1)
    setCart(newCart)
  }

  async function handleSubmit(formData: FormData) {
    await createPreOrder(formData)
    setCart([])
    formRef.current?.reset() 
  }

  return (
    <Card className="h-fit border-blue-200 shadow-sm">
      <CardHeader className="bg-blue-50/50">
        <CardTitle className="text-blue-700 flex items-center gap-2">
          <CalendarPlus className="w-5 h-5" /> Catat PO Baru
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form ref={formRef} action={handleSubmit} className="space-y-5">
          <input type="hidden" name="cart" value={JSON.stringify(cart)} />

          <div className="space-y-2">
            <label className="text-sm font-semibold">Nama Pemesan</label>
            <Input name="customerName" placeholder="Cth: Hajatan Pak RT" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Tanggal Diambil</label>
            <Input name="dueDate" type="date" required />
          </div>

          <div className="p-4 bg-slate-50 rounded-lg space-y-3 border">
            <label className="text-xs font-bold uppercase text-slate-500">Pesan Apa?</label>
            <div className="flex gap-2">
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">- Pilih Produk -</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <Input 
                type="number" 
                placeholder="Kg" 
                className="w-20"
                value={qty}
                onChange={(e) => setQty(e.target.value)}
              />
              <Button type="button" onClick={addToCart} variant="secondary">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* List Pesanan */}
          {cart.length > 0 && (
            <ul className="space-y-2 border-t pt-2">
              {cart.map((item, idx) => (
                <li key={idx} className="flex justify-between items-center text-sm p-2 hover:bg-slate-50 rounded">
                  <span>{item.productName}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold">{item.qty} kg</span>
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={cart.length === 0}>
            Simpan PO
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}