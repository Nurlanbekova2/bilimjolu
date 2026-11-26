'use client';

// app/components/PaymentButton.tsx
import { useState } from 'react';

interface PaymentButtonProps {
  invoiceId: string;
  studentId: string;
  description?: string;
  /** Текст внутри кнопки. По умолчанию "Оплатить 5 сом" */
  label?: string;
  className?: string;
}

/**
 * Кнопка оплаты через Finik Pay (QR).
 * Цена фиксирована: 5 сом.
 *
 * Использование:
 *   <PaymentButton invoiceId="invoice-uuid" studentId="student-uuid" />
 */
export default function PaymentButton({
  invoiceId,
  studentId,
  description,
  label = 'Оплатить 5 сом',
  className,
}: PaymentButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState<string | null>(null);

  const handlePayment = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/finik/create-payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId, studentId, description }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Не удалось создать платёж');
      }

      if (!data.paymentUrl) {
        throw new Error('URL платёжной страницы не получен');
      }

      // Редирект на страницу оплаты Finik (QR-код)
      window.location.href = data.paymentUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неизвестная ошибка');
      setIsLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-start gap-2">
      <button
        onClick={handlePayment}
        disabled={isLoading}
        className={
          className ??
          'rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'
        }
      >
        {isLoading ? 'Создание платежа…' : label}
      </button>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
