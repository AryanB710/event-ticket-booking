import { useCallback, useState } from 'react';
import { eventsApi, hasActiveFilters } from '../api/endpoints';
import type { EventFilters, TicketEvent } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { EventCard } from '../components/EventCard';
import { EventFiltersBar } from '../components/EventFiltersBar';
import { useToast } from '../components/Toast';
import { EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { useResource } from '../lib/useResource';

export function EventsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [filters, setFilters] = useState<EventFilters>({});
  const [booking, setBooking] = useState<TicketEvent | null>(null);
  const fetchEvents = useCallback(
    () => (hasActiveFilters(filters) ? eventsApi.search(filters) : eventsApi.list()),
    [filters],
  );
  const { data: events = [], loading, error, reload } = useResource(fetchEvents);

  async function confirmBooking(tickets: number, idempotencyKey: string) {
    if (!booking) return;
    await eventsApi.book(booking.id, tickets, idempotencyKey);
    toast(`Booked ${tickets} ${tickets === 1 ? 'ticket' : 'tickets'} for ${booking.name}`);
    setBooking(null);
    reload();
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-brand-600 via-indigo-600 to-fuchsia-600 px-6 py-10 text-white shadow-lg sm:px-10">
        <p className="text-sm font-medium text-indigo-100">Hi {user?.name.split(' ')[0]} 👋</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
          Find your next live experience
        </h1>
        <p className="mt-2 max-w-xl text-indigo-100">
          Concerts, conferences, matches and plays. Book in seconds and cancel any time before the
          show.
        </p>
      </section>

      <EventFiltersBar onSearch={setFilters} />
      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <Spinner label="Loading events" />
      ) : events.length === 0 ? (
        <EmptyState title="No events found">
          {hasActiveFilters(filters) ? 'Try different filters.' : 'Check back soon for new events.'}
        </EmptyState>
      ) : (
        <>
          <p className="text-sm text-slate-500">
            {events.length} upcoming {events.length === 1 ? 'event' : 'events'}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} onBook={setBooking} />
            ))}
          </div>
        </>
      )}

      {booking && (
        <BookingDialog
          event={booking}
          onConfirm={confirmBooking}
          onClose={() => setBooking(null)}
        />
      )}
    </div>
  );
}
