import { useState } from 'react';
import { Link } from 'react-router';
import { bookingsApi } from '../api/endpoints';
import type { Booking } from '../api/types';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { Button, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { formatDateTime, formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

export function MyBookingsPage() {
  const toast = useToast();
  const { data: bookings = [], loading, error, reload } = useResource(bookingsApi.mine);
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  async function confirmCancel() {
    if (!cancelling) return;
    await bookingsApi.cancel(cancelling.id);
    toast('Booking cancelled. Your seats have been released.');
    setCancelling(null);
    reload();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">My bookings</h1>
      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <Spinner label="Loading bookings" />
      ) : bookings.length === 0 ? (
        <EmptyState title="No bookings yet">
          <Link to="/" className="font-semibold text-brand-600 hover:underline">
            Browse upcoming events
          </Link>
        </EmptyState>
      ) : (
        <ul className="space-y-4">
          {bookings.map((booking) => (
            <BookingItem
              key={booking.id}
              booking={booking}
              onCancel={() => setCancelling(booking)}
            />
          ))}
        </ul>
      )}

      {cancelling && (
        <ConfirmDialog
          title="Cancel this booking?"
          confirmLabel="Cancel booking"
          onConfirm={confirmCancel}
          onClose={() => setCancelling(null)}
        >
          Your {cancelling.tickets} {cancelling.tickets === 1 ? 'ticket' : 'tickets'} for{' '}
          <strong>{cancelling.event.name}</strong> will be released. This cannot be undone.
        </ConfirmDialog>
      )}
    </div>
  );
}

export function BookingItem({ booking, onCancel }: { booking: Booking; onCancel: () => void }) {
  const cancelled = booking.status === 'cancelled';

  return (
    <li
      className={`flex flex-col gap-4 rounded-2xl border bg-white p-5 shadow-sm sm:flex-row sm:items-center ${
        cancelled ? 'border-slate-200 opacity-70' : 'border-slate-200'
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <CategoryBadge category={booking.event.category} />
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              cancelled ? 'bg-slate-100 text-slate-600' : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {cancelled ? 'Cancelled' : 'Confirmed'}
          </span>
        </div>
        <h2 className="truncate text-lg font-semibold text-slate-900">{booking.event.name}</h2>
        <p className="text-sm text-slate-600">
          {booking.event.venue} · {formatDateTime(booking.event.startsAt)}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Booking #{booking.id} · booked {formatDateTime(booking.bookedAt)}
          {booking.cancelledAt && ` · cancelled ${formatDateTime(booking.cancelledAt)}`}
        </p>
      </div>
      <div className="flex items-center justify-between gap-6 sm:justify-end">
        <div className="text-right">
          <p className="text-lg font-bold text-slate-900">{formatPrice(booking.totalPrice)}</p>
          <p className="text-xs text-slate-500">
            {booking.tickets} × {formatPrice(booking.unitPrice)}
          </p>
        </div>
        {booking.canCancel && (
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </li>
  );
}
