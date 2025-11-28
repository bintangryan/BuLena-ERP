'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

// 1. CREATE (Tetap sama)
export async function createPreOrder(formData: FormData) {
  const customerName = formData.get("customerName") as string
  const dateStr = formData.get("dueDate") as string 
  const cartJson = formData.get("cart") as string
  const cart = JSON.parse(cartJson)

  if (!customerName || !dateStr || cart.length === 0) return

  let totalAmount = 0
  const orderItems = []

  for (const item of cart) {
    const product = await prisma.product.findUnique({ where: { id: parseInt(item.productId) } })
    if (!product) continue

    const subtotal = Number(product.selling_price) * item.qty
    totalAmount += subtotal

    orderItems.push({
      product_id: product.id,
      quantity: item.qty,
      price_per_unit: product.selling_price,
      subtotal: subtotal
    })
  }

  await prisma.order.create({
    data: {
      customer_name: customerName,
      total_amount: totalAmount,
      status: "PRE_ORDER",
      due_date: new Date(dateStr), 
      items: { create: orderItems }
    }
  })

  revalidatePath("/preorder")
}

// 2. FULFILL / AMBIL BARANG (Tetap sama)
export async function fulfillPreOrder(formData: FormData) {
  const orderId = parseInt(formData.get("orderId") as string)
  // Tangkap status yang dikirim dari form (Default PENDING kalo ga ada)
  const paymentStatus = (formData.get("status") as "COMPLETED" | "PENDING") || "PENDING"

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { include: { product: true } } }
  })

  if (!order) return

  // 1. Validasi Stok
  for (const item of order.items) {
    if (item.product.current_stock < item.quantity) {
      throw new Error(`Stok ${item.product.name} tidak cukup!`)
    }
  }

  await prisma.$transaction(async (tx) => {
    // 2. Potong Stok
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.product_id },
        data: { current_stock: { decrement: item.quantity } }
      })
    }

    // 3. Update Status Order (Sesuai Pilihan User)
    await tx.order.update({
      where: { id: orderId },
      data: { status: paymentStatus } // <-- Pakai status dari input
    })
  })

  revalidatePath("/preorder")
  revalidatePath("/products") 
  revalidatePath("/sales")
  revalidatePath("/dashboard") // Update omzet dashboard
}

// 3. UPDATE ORDER (BARU: EDIT ISI PESANAN)
export async function updatePreOrder(formData: FormData) {
  const orderId = parseInt(formData.get("orderId") as string)
  const cartJson = formData.get("cart") as string
  const cart = JSON.parse(cartJson) // Array item terbaru

  if (!orderId || cart.length === 0) return

  let totalAmount = 0
  
  await prisma.$transaction(async (tx) => {
    // A. Hapus semua item lama
    await tx.orderItem.deleteMany({
      where: { order_id: orderId }
    })

    // B. Masukkan item baru (Re-insert)
    for (const item of cart) {
      const product = await tx.product.findUnique({ where: { id: parseInt(item.productId) } })
      if (!product) continue

      const subtotal = Number(product.selling_price) * item.qty
      totalAmount += subtotal

      await tx.orderItem.create({
        data: {
          order_id: orderId,
          product_id: product.id,
          quantity: item.qty,
          price_per_unit: product.selling_price,
          subtotal: subtotal
        }
      })
    }

    // C. Update Total Harga di Header
    await tx.order.update({
      where: { id: orderId },
      data: { total_amount: totalAmount }
    })
  })

  revalidatePath("/preorder")
}

// 4. CANCEL ORDER (BARU)
export async function cancelOrder(formData: FormData) {
  const orderId = parseInt(formData.get("orderId") as string)
  
  await prisma.order.update({
    where: { id: orderId },
    data: { status: "CANCELLED" } // Status dibatalkan
  })

  revalidatePath("/preorder")
}

