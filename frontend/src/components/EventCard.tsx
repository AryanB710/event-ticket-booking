import type { ReactNode } from 'react';
import type { TicketEvent } from '../api/types';
import { availability, canBook, formatDateTime, formatPrice } from '../lib/format';
import { CategoryBadge } from './CategoryBadge';

const AVAILABILITY_STYLES = {
  available: 'text-emerald-700',
  'few-left': 'text-amber-700 font-semibold',
  'sold-out': 'text-rose-700 font-semibold',
  started: 'text-slate-500',
} as const;

interface Props {
  event: TicketEvent;
  onBook: (event: TicketEvent) => void;
  now?: Date;
  /** Extra controls, e.g. admin actions. */
  actions?: ReactNode;
}

export function EventCard({ event, onBook, now = new Date(), actions }: Props) {
  const seats = availability(event, now);
  const bookable = canBook(event, now);
  const date = new Date(event.startsAt);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start gap-4 p-5">
        <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-brand-50 py-2 text-brand-700">
          <span className="text-xs font-semibold uppercase">
            {date.toLocaleString('en-IN', { month: 'short' })}
          </span>
          <span className="text-2xl leading-none font-bold">{date.getDate()}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <CategoryBadge category={event.category} />
            <span className="truncate text-xs text-slate-400">{event.code}</span>
          </div>
          <h3 className="truncate text-lg font-semibold text-slate-900">{event.name}</h3>
          <p className="truncate text-sm text-slate-600">{event.venue}</p>
          <p className="mt-1 text-sm text-slate-500">{formatDateTime(event.startsAt)}</p>
        </div>
      </div>

      {event.description && (
        <p className="line-clamp-2 px-5 text-sm text-slate-600">{event.description}</p>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
        <div>
          <p className="text-lg font-bold text-slate-900">{formatPrice(event.ticketPrice)}</p>
          <p className={`text-xs ${AVAILABILITY_STYLES[seats.status]}`}>{seats.label}</p>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button
            type="button"
            disabled={!bookable}
            onClick={() => onBook(event)}
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {bookable ? 'Book' : seats.status === 'sold-out' ? 'Sold out' : 'Already started'}
          </button>
        </div>
      </div>
    </article>
  );
}
