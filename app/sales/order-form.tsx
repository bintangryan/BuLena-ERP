'use client'

import { useState, useRef } from "react"
import { createOrder } from "@/app/actions/sales"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ShoppingCart, Plus, Trash2, Loader2, CreditCard, Clock } from "lucide-react"
import { useFormStatus } from "react-dom"

type Props = {
  products: any[]
}

export default function OrderForm({ products }: Props) {
  const [cart, setCart] = useState<{ productId: string, qty: number, productName: string, price: number }[]>([])
  const [selectedProduct, setSelectedProduct] = useState("")
  const [qty, setQty] = useState("")
  const [status, setStatus] = useState("COMPLETED")
  
  const formRef = useRef<HTMLFormElement>(null)

  const addToCart = () => {
    if (!selectedProduct || !qty) return
    const product = products.find(p => p.id.toString() === selectedProduct)
    if (!product) return

    const quantityToAdd = parseFloat(qty)

    // --- LOGIC BARU: AKUMULASI QTY ---
    const existingIndex = cart.findIndex(item => item.productId === selectedProduct)

    if (existingIndex > -1) {
      // Update item yang ada
      const newCart = [...cart]
      newCart[existingIndex].qty += quantityToAdd
      setCart(newCart)
    } else {
      // Tambah item baru
      setCart([...cart, {
        productId: selectedProduct,
        qty: quantityToAdd,
        productName: product.name,
        price: Number(product.selling_price)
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

  const grandTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0)

  async function handleOrder(formData: FormData) {
    await createOrder(formData)
    setCart([]) 
    formRef.current?.reset()
    setStatus("COMPLETED")
  }

  return (
    <Card className="h-fit border-green-200 shadow-sm">
      <CardHeader className="bg-green-50/50">
        <CardTitle className="text-green-700 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" /> Kasir / Order Baru
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-6">
        <form ref={formRef} action={handleOrder} className="space-y-6">
          <input type="hidden" name="cart" value={JSON.stringify(cart)} />
          <input type="hidden" name="status" value={status} />

          <div className="space-y-2">
            <label className="text-sm font-semibold">Nama Pelanggan</label>
            <Input name="customerName" placeholder="Cth: Bu Susi" required />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold">Tipe Pembayaran</label>
            <div className="grid grid-cols-2 gap-2">
              <div 
                onClick={() => setStatus("COMPLETED")}
                className={`cursor-pointer border rounded-lg p-3 flex items-center justify-center gap-2 transition-all ${status === 'COMPLETED' ? 'bg-green-100 border-green-500 text-green-700 font-bold ring-1 ring-green-500' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
              >
                <CreditCard className="w-4 h-4" />Lunas
              </div>
              <div 
                onClick={() => setStatus("PENDING")}
                className={`cursor-pointer border rounded-lg p-3 flex items-center justify-center gap-2 transition-all ${status === 'PENDING' ? 'bg-orange-100 border-orange-500 text-orange-700 font-bold ring-1 ring-orange-500' : 'bg-white text-gray-500 hover:bg-gray-50'}`}
              >
                <Clock className="w-4 h-4" />Pending
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg space-y-3 border">
            <label className="text-xs font-bold uppercase text-slate-500">Input Barang</label>
            <div className="flex gap-2">
              <select 
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
              >
                <option value="">- Pilih Produk -</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Stok: {p.current_stock})
                  </option>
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

          <div className="space-y-2">
            <label className="text-sm font-semibold">Keranjang Belanja</label>
            {cart.length === 0 ? (
              <p className="text-sm text-gray-400 italic">Belum ada barang.</p>
            ) : (
              <ul className="space-y-2">
                {cart.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-center text-sm border-b pb-2">
                    <span>{item.productName} <span className="text-gray-500">x {item.qty}kg</span></span>
                    <div className="flex items-center gap-3">
                      <span className="font-medium">Rp {(item.price * item.qty).toLocaleString('id-ID')}</span>
                      <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t flex justify-between items-center">
            <span className="text-lg font-bold text-gray-700">Total:</span>
            <span className="text-xl font-bold text-green-600">Rp {grandTotal.toLocaleString('id-ID')}</span>
          </div>

          <SubmitButton disabled={cart.length === 0} />
        </form>
      </CardContent>
    </Card>
  )
}

function SubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()
  
  return (
    <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={disabled || pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memproses...
        </>
      ) : (
        "Buat Order (Checkout)"
      )}
    </Button>
  )
}