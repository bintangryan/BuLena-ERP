'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createBatch(formData: FormData) {
  const productId = parseInt(formData.get("productId") as string)
  const cost = parseFloat(formData.get("cost") as string)
  const output = parseFloat(formData.get("output") as string)
  const dateStr = formData.get("date") as string // Format YYYY-MM-DD

  if (!productId || !cost || !output) return

  // Pakai Transaction: Simpan Batch & Update Stok Produk
  await prisma.$transaction(async (tx) => {
    // 1. Catat Batch
    await tx.productionBatch.create({
      data: {
        product_id: productId,
        production_cost: cost,
        output_quantity: output,
        date: dateStr ? new Date(dateStr) : new Date()
      }
    })

    // 2. Tambah Stok Produk
    await tx.product.update({
      where: { id: productId },
      data: { current_stock: { increment: output } }
    })
  })

  revalidatePath("/production")
  revalidatePath("/products")
}