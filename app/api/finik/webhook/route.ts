// app/api/finik/webhook/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyFinikWebhook, isTimestampValid, FinikWebhookData } from '@/lib/finik';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic'
/**
 * POST /api/finik/webhook
 * Вызывается Finik после завершения платежа.
 */
export async function POST(request: NextRequest) {
  try {
    // 1. Заголовки
    const signature = request.headers.get('signature');
    const timestamp  = request.headers.get('x-api-timestamp');
    const host       = request.headers.get('host') ?? '';

    if (!signature || !timestamp) {
      console.error('[Finik webhook] Missing signature or timestamp');
      return NextResponse.json({ error: 'Missing signature or timestamp' }, { status: 400 });
    }

    // 2. Защита от replay-атак
    if (!isTimestampValid(timestamp)) {
      console.error('[Finik webhook] Timestamp expired or invalid');
      return NextResponse.json({ error: 'Invalid timestamp' }, { status: 400 });
    }

    // 3. Тело запроса
    const body: FinikWebhookData = await request.json();

    // 4. Верификация подписи
    const isValid = await verifyFinikWebhook(
      signature,
      timestamp,
      body as unknown as Record<string, unknown>,
      { host },
      '/api/finik/webhook',
    );

    if (!isValid) {
      console.error('[Finik webhook] Invalid signature');
      // В продакшене жёстко отклоняем
      if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
      // В dev продолжаем (удобно для локального тестирования)
      console.warn('[Finik webhook] Signature check skipped in development');
    }

    // 5. Парсим metadata
    let metadata: { studentId?: string; invoiceId?: string; paymentId?: string } = {};
    try {
      if (body.data?.metadata) {
        metadata =
          typeof body.data.metadata === 'string'
            ? JSON.parse(body.data.metadata)
            : (body.data.metadata as typeof metadata);
      }
    } catch {
      console.error('[Finik webhook] Failed to parse metadata');
    }

    const { studentId, invoiceId } = metadata;

    // 6. Успешный платёж
    if (body.status === 'SUCCEEDED' || body.status === 'succeeded') {
      if (!studentId || !invoiceId) {
        console.error('[Finik webhook] Missing studentId or invoiceId in metadata');
        return NextResponse.json({ error: 'Missing metadata' }, { status: 400 });
      }

      // Создаём запись Payment и обновляем Invoice в одной транзакции
      await prisma.$transaction([
        // Создать запись об оплате
        prisma.payment.create({
          data: {
            studentId,
            amount: body.amount,
            currency: 'KGS',
            paymentMethod: 'FINIK_QR',
            externalTxId: body.transactionId,
            status: 'completed',
            comment: `Finik QR payment. PaymentId: ${metadata.paymentId ?? ''}`,
          },
        }),
        // Обновить статус инвойса на paid
        prisma.invoice.update({
          where: { id: invoiceId },
          data: {
            status: 'paid',
            paidAmount: body.amount,
          },
        }),
      ]);

      console.log(
        `[Finik webhook] PAYMENT_SUCCESS | invoiceId: ${invoiceId} | studentId: ${studentId} | amount: ${body.amount} | txId: ${body.transactionId}`,
      );
    }

    // 7. Неудачный платёж — просто логируем
    else if (body.status === 'FAILED' || body.status === 'failed') {
      console.error(
        `[Finik webhook] PAYMENT_FAILED | invoiceId: ${invoiceId} | studentId: ${studentId} | txId: ${body.transactionId}`,
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[Finik webhook] Internal error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
