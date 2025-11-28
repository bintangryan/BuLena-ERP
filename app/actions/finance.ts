'use server'

import { prisma } from "@/lib/prisma"
import { revalidatePath } from "next/cache"

export async function createExpense(formData: FormData) {
  const name = formData.get("name") as string
  const amount = parseFloat(formData.get("amount") as string)
  const category = formData.get("category") as any // FIXED, VARIABLE, SALARY, etc

  if (!name || !amount) return

  await prisma.expense.create({
    data: {
      name,
      amount,
      category: category || "OTHER",
      date: new Date()
    }
  })

  revalidatePath("/finance")
  revalidatePath("/dashboard") // Update dashboard nanti
}