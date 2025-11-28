'use client'

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { updatePreOrder, cancelOrder, fulfillPreOrder } from "@/app/actions/preorder"
import { Trash2, Plus, Package, XCircle, Save, Pencil } from "lucide-react"

// Tipe data
type OrderWithItems = {
  id: number
  customer_name: string
  due_date: Date | null
  items: {
    product: { id: number, name: string, selling_price: any }
    quantity: number
  }[]
}

type Props = {
  order: OrderWithItems
  products: any[] 
}

export default function EditOrderDialog({ order, products }: Props) {
  const [open, setOpen] = useState(false)
  
  // State Keranjang
  const [cart, setCart] = useState(order.items.map(item => ({
    productId: item.product.id.toString(),
    productName: item.product.name,
    qty: item.quantity,
    price: Number(item.product.selling_price)
  })))

  const [newProductId, setNewProductId] = useState("")
  const [newQty, setNewQty] = useState("")

  const addItem = () => {
    if(!newProductId || !newQty) return
    const product = products.find(p => p.id.toString() === newProductId)
    if(!product) return

    const existingIdx = cart.findIndex(c => c.productId === newProductId)
    if(existingIdx > -1) {
      const newCart = [...cart]
      newCart[existingIdx].qty += parseFloat(newQty)
      setCart(newCart)
    } else {
      setCart([...cart, {
        productId: newProductId,
        productName: product.name,
        qty: parseFloat(newQty),
        price: Number(product.selling_price)
      }])
    }
    setNewQty("")
  }

  const removeItem = (index: number) => {
    const newCart = [...cart]
    newCart.splice(index, 1)
    setCart(newCart)
  }

  const updateQty = (index: number, val: string) => {
    const newCart = [...cart]
    newCart[index].qty = parseFloat(val) || 0
    setCart(newCart)
  }

  const handleSave = async () => {
    const formData = new FormData()
    formData.append("orderId", order.id.toString())
    formData.append("cart", JSON.stringify(cart))
    await updatePreOrder(formData)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      
      {/* --- PERUBAHAN DISINI: CUMA TOMBOL EDIT --- */}
      <DialogTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className="h-9 text-slate-600 border-slate-200 hover:bg-slate-50 shadow-sm"
        >
          <Pencil className="w-3.5 h-3.5 mr-1.5" /> Edit
        </Button>
      </DialogTrigger>
      {/* ----------------------------------------- */}

      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Detail Pesanan #{order.id} - {order.customer_name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          
          {/* LIST ITEM (EDITABLE) */}
          <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
            <Label>Item Pesanan</Label>
            {cart.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2 text-sm">
                <div className="flex-1 bg-slate-100 p-2 rounded text-slate-700 font-medium">
                  {item.productName}
                </div>
                <Input 
                  type="number" 
                  className="w-20 h-9" 
                  value={item.qty} 
                  onChange={(e) => updateQty(idx, e.target.value)}
                />
                <Button size="icon" variant="ghost" className="h-9 w-9 text-red-500" onClick={() => removeItem(idx)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          {/* FORM TAMBAH BARANG */}
          <div className="p-3 border rounded-lg bg-slate-50 space-y-2">
            <Label className="text-xs text-slate-500">TAMBAH BARANG LAIN</Label>
            <div className="flex gap-2">
              <select 
                className="flex h-9 w-full rounded-md border border-input bg-white px-3 text-sm"
                value={newProductId}
                onChange={(e) => setNewProductId(e.target.value)}
              >
                <option value="">- Pilih Produk -</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <Input 
                type="number" 
                placeholder="Kg" 
                className="w-20 h-9 bg-white" 
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
              />
              <Button size="sm" variant="secondary" onClick={addItem} type="button">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-between w-full border-t pt-4">
          
          <form action={cancelOrder}>
            <input type="hidden" name="orderId" value={order.id} />
            <Button type="submit" variant="destructive" size="sm">
              <XCircle className="w-4 h-4 mr-2" /> Batalkan PO
            </Button>
          </form>

          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" /> Simpan
            </Button>
            
            {/* Tombol Ambil juga ada di dalam dialog, opsional sih karena di luar udah ada */}
            <form action={fulfillPreOrder}>
              <input type="hidden" name="orderId" value={order.id} />
              <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Package className="w-4 h-4 mr-2" /> Ambil
              </Button>
            </form>
          </div>

        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}