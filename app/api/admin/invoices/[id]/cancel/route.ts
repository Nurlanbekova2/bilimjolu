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
        status: 'cancelled',
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Счет отменен',
      invoice,
    })
  } catch (error) {
    console.error('Error cancelling invoice:', error)
    return NextResponse.json(
      { success: false, message: 'Ошибка отмены счета' },
      { status: 500 }
    )
  }
}
