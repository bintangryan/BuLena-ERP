'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createOrder(formData: FormData) {
  const customerName = formData.get("customerName") as string
  const cartJson = formData.get("cart") as string
  
  // Ambil status dari form (Default PENDING kalo error)
  const status = (formData.get("status") as "COMPLETED" | "PENDING") || "PENDING"
  
  const cart = JSON.parse(cartJson)

  if (!customerName || cart.length === 0) return

  try {
    await prisma.$transaction(async (tx) => {
      
      const orderItemsData = []
      let totalOrderAmount = 0
      
      for (const item of cart) {
        const product = await tx.product.findUnique({ where: { id: parseInt(item.productId) } })
        
        if (!product) throw new Error("Produk tidak ditemukan")
        
        if (product.current_stock < item.qty) {
          throw new Error(`Stok ${product.name} kurang! Sisa: ${product.current_stock}, Diminta: ${item.qty}`)
        }

        const subtotal = Number(product.selling_price) * item.qty
        totalOrderAmount += subtotal

        orderItemsData.push({
          product_id: product.id,
          quantity: item.qty,
          price_per_unit: product.selling_price, 
          subtotal: subtotal
        })

        await tx.product.update({
          where: { id: product.id },
          data: { current_stock: { decrement: item.qty } }
        })
      }

      // SIMPAN ORDER DENGAN STATUS YANG DIPILIH
      await tx.order.create({
        data: {
          customer_name: customerName,
          total_amount: totalOrderAmount,
          status: status, // <--- Pake variable status dari form
          items: {
            create: orderItemsData
          }
        }
      })
    })
  } catch (error: any) {
    console.error(error)
    throw new Error(error.message) 
  }

  revalidatePath("/sales")
  revalidatePath("/products") 
  revalidatePath("/dashboard")
}

export async function markOrderAsPaid(formData: FormData) {
  const orderId = parseInt(formData.get("orderId") as string)

  if (!orderId) return

  await prisma.order.update({
    where: { id: orderId },
    data: { status: "COMPLETED" }
  })

  revalidatePath("/sales")
  revalidatePath("/dashboard") // Biar omzet di dashboard nambah
}