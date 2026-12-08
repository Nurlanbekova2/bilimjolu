// app/api/finik/create-payment/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createFinikPayment } from '@/lib/finik';

export const dynamic = 'force-dynamic'
const FIXED_AMOUNT = 5; // сом — фиксированная цена

/**
 * POST /api/finik/create-payment
 * Body: { invoiceId: string; studentId: string; description?: string }
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { invoiceId, studentId, description } = body as {
      invoiceId?: string;
      studentId?: string;
      description?: string;
    };

    if (!invoiceId || !studentId) {
      return NextResponse.json(
        { error: 'Missing required fields: invoiceId, studentId' },
        { status: 400 },
      );
    }

    const paymentUrl = await createFinikPayment({
      amount: FIXED_AMOUNT,
      invoiceId,
      studentId,
      description,
    });

    return NextResponse.json({
      success: true,
      paymentUrl,
      amount: FIXED_AMOUNT,
    });
  } catch (error) {
    console.error('Error creating Finik payment:', error);
    return NextResponse.json(
      {
        error: 'Failed to create payment',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
