'use client'

import { useState } from "react"
import { updateProduct, deleteProduct } from "@/app/actions/product"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pencil, Trash2, Save, AlertTriangle } from "lucide-react"

type ProductData = {
  id: number
  name: string
  sku: string | null
  selling_price: any
}

export function EditProductDialog({ product }: { product: ProductData }) {
  const [open, setOpen] = useState(false)

  const handleSave = async (formData: FormData) => {
    await updateProduct(formData)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-800 hover:bg-blue-50">
          <Pencil className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Produk</DialogTitle>
        </DialogHeader>
        <form action={handleSave} className="space-y-4 py-2">
          <input type="hidden" name="id" value={product.id} />
          
          <div className="space-y-2">
            <Label>Nama Produk</Label>
            <Input name="name" defaultValue={product.name} required />
          </div>
          
          <div className="space-y-2">
            <Label>Kode (SKU)</Label>
            <Input name="sku" defaultValue={product.sku || ""} />
          </div>

          <div className="space-y-2">
            <Label>Harga Jual (Rp)</Label>
            <Input name="price" type="number" defaultValue={Number(product.selling_price)} required />
          </div>

          <DialogFooter>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
              <Save className="w-4 h-4 mr-2" /> Simpan Perubahan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function DeleteProductDialog({ id, name }: { id: number, name: string }) {
  const [open, setOpen] = useState(false)

  const handleDelete = async (formData: FormData) => {
    await deleteProduct(formData)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50">
          <Trash2 className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-red-600 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" /> Hapus Produk?
          </DialogTitle>
        </DialogHeader>
        <div className="py-4 text-slate-600">
          Apakah Anda yakin ingin menghapus <strong>"{name}"</strong>? <br/>
          <span className="text-xs text-red-500 mt-2 block">
            *Data tidak bisa dihapus jika sudah pernah ada transaksi/produksi.
          </span>
        </div>
        <DialogFooter>
          <form action={handleDelete}>
            <input type="hidden" name="id" value={id} />
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" variant="destructive">Ya, Hapus</Button>
            </div>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}