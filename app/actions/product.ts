'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

// 1. CREATE (Tambah)
export async function createProduct(formData: FormData) {
  const name = formData.get("name") as string
  const price = parseFloat(formData.get("price") as string) || 0
  const sku = formData.get("sku") as string

  await prisma.product.create({
    data: {
      name,
      selling_price: price,
      sku: sku || undefined,
      current_stock: 0,
    },
  })

  revalidatePath("/products")
}

// 2. UPDATE (Edit)
export async function updateProduct(formData: FormData) {
  const id = parseInt(formData.get("id") as string)
  const name = formData.get("name") as string
  const price = parseFloat(formData.get("price") as string) || 0
  const sku = formData.get("sku") as string

  if (!id) return

  await prisma.product.update({
    where: { id },
    data: {
      name,
      selling_price: price,
      sku: sku || undefined,
    },
  })

  revalidatePath("/products")
}

// 3. DELETE (Hapus)
export async function deleteProduct(formData: FormData) {
  const id = parseInt(formData.get("id") as string)

  if (!id) return

  try {
    await prisma.product.delete({
      where: { id },
    })
  } catch (error) {
    // Kalau produk udah pernah dipake transaksi, biasanya error (Foreign Key Constraint)
    // Di real app, kita harus handle ini (misal: soft delete), tapi utk skrg kita biarin error log aja
    console.error("Gagal hapus produk:", error)
  }

  revalidatePath("/products")
}