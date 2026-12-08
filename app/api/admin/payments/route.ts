import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const method = searchParams.get('method')

    const payments = await prisma.payment.findMany({
      where: {
        ...(status ? { status } : {}),
        ...(method ? { paymentMethod: method } : {}),
      },
      orderBy: { paidAt: 'desc' },
      include: {
        student: { select: { id: true, firstName: true, lastName: true, studentCode: true } },
        allocations: {
          include: {
            invoice: { select: { id: true, netAmount: true, dueDate: true, invoiceNumber: true } },
          },
          take: 1,
        },
      },
      take: 500,
    })

    const result = payments.map((p) => ({
      id: p.id,
      amount: Number(p.amount),
      currency: p.currency,
      status: p.status,
      paymentMethod: p.paymentMethod,
      paidAt: p.paidAt,
      externalTxId: p.externalTxId,
      comment: p.comment,
      student: p.student
        ? { id: p.student.id, name: `${p.student.lastName} ${p.student.firstName}`, studentCode: p.student.studentCode ?? '' }
        : null,
      invoice: p.allocations[0]?.invoice ?? null,
    }))

    const totalRevenue = result.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0)
    const stats = {
      totalRevenue,
      completed: result.filter(p => p.status === 'completed').length,
      pending:   result.filter(p => p.status === 'pending').length,
      failed:    result.filter(p => p.status === 'failed').length,
    }

    return NextResponse.json({ success: true, payments: result, total: result.length, stats })
  } catch (err) {
    console.error('[admin/payments GET]', err)
    return NextResponse.json({ success: false, payments: [], total: 0 }, { status: 500 })
  }
}
