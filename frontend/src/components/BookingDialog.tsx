import { useState } from 'react';
import { ApiError } from '../api/client';
import type { TicketEvent } from '../api/types';
import { formatDateTime, formatPrice, maxTicketsPerBooking } from '../lib/format';
import { Modal } from './Modal';
import { Button, ErrorMessage } from './ui';

interface Props {
  event: TicketEvent;
  onConfirm: (tickets: number, idempotencyKey: string) => Promise<void>;
  onClose: () => void;
}

export function BookingDialog({ event, onConfirm, onClose }: Props) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  // One key per intended booking: retries of the same choice reuse it, so a
  // response lost on the network can't turn into a second booking.
  const [attempt, setAttempt] = useState(() => ({ tickets: 1, key: crypto.randomUUID() }));
  const max = maxTicketsPerBooking(event);
  // Work in paise so the total never shows floating point noise.
  const total = (Math.round(event.ticketPrice * 100) * tickets) / 100;

  async function confirm() {
    setSubmitting(true);
    setError('');
    try {
      const key = attempt.tickets === tickets ? attempt.key : crypto.randomUUID();
      setAttempt({ tickets, key });
      await onConfirm(tickets, key);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed. Please try again.');
      setSubmitting(false);
    }
  }

  const stepButton =
    'flex size-10 items-center justify-center rounded-full text-xl font-semibold ring-1 ring-slate-300 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <p className="text-sm text-slate-600">
        {event.venue} · {formatDateTime(event.startsAt)}
      </p>

      <div className="my-6 flex items-center justify-between rounded-xl bg-slate-50 p-4">
        <div>
          <p className="text-sm font-medium text-slate-700">Tickets</p>
          <p className="text-xs text-slate-500">
            {formatPrice(event.ticketPrice)} each · max {max}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Remove a ticket"
            className={stepButton}
            disabled={tickets <= 1 || submitting}
            onClick={() => setTickets((t) => t - 1)}
          >
            −
          </button>
          <output aria-label="Number of tickets" className="w-6 text-center text-xl font-bold">
            {tickets}
          </output>
          <button
            type="button"
            aria-label="Add a ticket"
            className={stepButton}
            disabled={tickets >= max || submitting}
            onClick={() => setTickets((t) => t + 1)}
          >
            +
          </button>
        </div>
      </div>

      <div className="mb-4 flex items-baseline justify-between">
        <span className="text-sm text-slate-600">Total</span>
        <span data-testid="booking-total" className="text-2xl font-bold text-slate-900">
          {formatPrice(total)}
        </span>
      </div>

      <ErrorMessage>{error}</ErrorMessage>

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={confirm} disabled={submitting}>
          {submitting ? 'Booking…' : 'Confirm booking'}
        </Button>
      </div>
    </Modal>
  );
}
