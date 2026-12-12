import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { eventsApi, type EventInput } from '../api/endpoints';
import type { TicketEvent } from '../api/types';
import { CategoryBadge } from '../components/CategoryBadge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EventForm } from '../components/EventForm';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { Button, EmptyState, ErrorMessage, Field, Spinner, inputClass } from '../components/ui';
import { formatDateTime, formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit'; event: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent };

export function AdminEventsPage() {
  const toast = useToast();
  const { data: events = [], loading, error, reload } = useResource(eventsApi.list);
  const [dialog, setDialog] = useState<Dialog | null>(null);

  const done = async (message: string) => {
    toast(message);
    setDialog(null);
    reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Manage events</h1>
          <p className="text-sm text-slate-500">Create, edit and remove upcoming events.</p>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>+ New event</Button>
      </div>
      <ErrorMessage>{error}</ErrorMessage>

      {loading ? (
        <Spinner label="Loading events" />
      ) : events.length === 0 ? (
        <EmptyState title="No upcoming events">Create the first one.</EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">When</th>
                <th className="px-4 py-3 text-right">Price</th>
                <th className="px-4 py-3 text-right">Seats</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {events.map((event) => (
                <tr key={event.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{event.name}</div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CategoryBadge category={event.category} /> {event.code} · {event.venue}
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">
                    {formatDateTime(event.startsAt)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {formatPrice(event.ticketPrice)}
                  </td>
                  <td
                    className={`px-4 py-3 text-right font-semibold ${event.seatsAvailable === 0 ? 'text-rose-600' : 'text-slate-900'}`}
                  >
                    {event.seatsAvailable}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1 whitespace-nowrap">
                      <RowAction onClick={() => setDialog({ kind: 'seats', event })}>
                        Add seats
                      </RowAction>
                      <RowAction onClick={() => setDialog({ kind: 'edit', event })}>Edit</RowAction>
                      <RowAction danger onClick={() => setDialog({ kind: 'delete', event })}>
                        Delete
                      </RowAction>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {dialog?.kind === 'create' && (
        <Modal title="New event" onClose={() => setDialog(null)}>
          <EventForm
            onCancel={() => setDialog(null)}
            onSubmit={async (input: EventInput) => {
              const created = await eventsApi.create(input);
              await done(`Created ${created.name}`);
            }}
          />
        </Modal>
      )}
      {dialog?.kind === 'edit' && (
        <Modal title={`Edit ${dialog.event.name}`} onClose={() => setDialog(null)}>
          <EventForm
            event={dialog.event}
            onCancel={() => setDialog(null)}
            onSubmit={async (input) => {
              await eventsApi.update(dialog.event.id, input);
              await done('Event updated');
            }}
          />
        </Modal>
      )}
      {dialog?.kind === 'seats' && (
        <AddSeatsDialog
          event={dialog.event}
          onClose={() => setDialog(null)}
          onSubmit={async (seats) => {
            await eventsApi.addSeats(dialog.event.id, seats);
            await done(`Added ${seats} seats to ${dialog.event.name}`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          confirmLabel="Delete event"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            await eventsApi.remove(dialog.event.id);
            await done('Event deleted');
          }}
        >
          <strong>{dialog.event.name}</strong> will be removed permanently. Events with confirmed
          bookings can't be deleted.
        </ConfirmDialog>
      )}
    </div>
  );
}

function RowAction({
  danger,
  ...props
}: {
  danger?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold ${
        danger ? 'text-rose-600 hover:bg-rose-50' : 'text-brand-700 hover:bg-brand-50'
      }`}
      {...props}
    />
  );
}

function AddSeatsDialog({
  event,
  onSubmit,
  onClose,
}: {
  event: TicketEvent;
  onSubmit: (seats: number) => Promise<void>;
  onClose: () => void;
}) {
  const [seats, setSeats] = useState('10');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit(Number(seats));
    } catch (err) {
      setError(
        err instanceof ApiError
          ? (err.details?.[0]?.message ?? err.message)
          : 'Could not add seats',
      );
      setSaving(false);
    }
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <p className="text-sm text-slate-600">Currently {event.seatsAvailable} seats available.</p>
        <Field label="Seats to add" htmlFor="seats">
          <input
            id="seats"
            type="number"
            min={1}
            step={1}
            className={inputClass}
            value={seats}
            onChange={(e) => setSeats(e.target.value)}
          />
        </Field>
        <ErrorMessage>{error}</ErrorMessage>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? 'Adding…' : 'Add seats'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
