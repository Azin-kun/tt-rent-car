import { addDays, parseISO } from 'date-fns';
import type { Invoice, InvoiceStatus, PaymentStatus } from '@/types';
import { BOOKINGS } from './bookings';
import { UNITS } from './units';

/** Invoice hanya dibuat untuk sewa yang tidak dibatalkan. */
const INVOICE_STATUS: Record<PaymentStatus, InvoiceStatus> = {
  paid: 'completed',
  pending: 'awaiting',
  overdue: 'overdue',
};

export const INVOICES: Invoice[] = BOOKINGS.filter(
  (booking) => booking.status !== 'cancelled',
).map((booking, index) => {
  const unit = UNITS.find((candidate) => candidate.id === booking.unitId);

  return {
    id: `i-${String(index + 1).padStart(2, '0')}`,
    code: `INV-TT${1000 + index + 1}`,
    bookingId: booking.id,
    clientId: booking.clientId,
    unitId: booking.unitId,
    ratePerDay: unit?.pricePerDay ?? 0,
    days: booking.days,
    amount: booking.amount,
    dueDate: addDays(parseISO(booking.startDate), 3).toISOString(),
    status: INVOICE_STATUS[booking.paymentStatus],
  };
});
