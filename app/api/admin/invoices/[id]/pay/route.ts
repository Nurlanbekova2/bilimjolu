import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const invoiceId = params.id

    const invoice = await prisma.invoice.update({
      where: { id: invoiceId },
      data: {
        status: 'paid',
        paidAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Счет отмечен как оплаченный',
      invoice,
    })
  } catch (error) {
    console.error('Error marking invoice as paid:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка обновления счета' },
      { status: 500 }
    )
  }
}
