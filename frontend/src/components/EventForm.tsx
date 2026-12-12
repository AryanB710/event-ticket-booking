import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { EventInput } from '../api/endpoints';
import { EVENT_CATEGORIES, type EventCategory, type TicketEvent } from '../api/types';
import { Button, ErrorMessage, Field, inputClass } from './ui';

const FIX_FIELDS = 'Please fix the highlighted fields';

interface Props {
  /** When given, the form edits this event; otherwise it creates a new one. */
  event?: TicketEvent;
  onSubmit: (input: EventInput) => Promise<void>;
  onCancel: () => void;
}

/** <input type="datetime-local"> works in local time without a zone; convert both ways. */
const toLocalInput = (iso: string) => {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};

export function EventForm({ event, onSubmit, onCancel }: Props) {
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: (event?.category ?? 'concert') as EventCategory,
    description: event?.description ?? '',
    startsAt: event ? toLocalInput(event.startsAt) : '',
    ticketPrice: event ? String(event.ticketPrice) : '',
    seatsAvailable: '100',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const missing: Record<string, string> = {};
    if (!form.startsAt) missing.startsAt = 'Pick a date and time';
    if (form.ticketPrice.trim() === '') missing.ticketPrice = 'Enter a ticket price';
    if (Object.keys(missing).length > 0) {
      setErrors(missing);
      setError(FIX_FIELDS);
      return;
    }

    setSaving(true);
    setErrors({});
    setError('');
    try {
      await onSubmit({
        code: form.code,
        name: form.name,
        venue: form.venue,
        category: form.category,
        description: form.description.trim() || null,
        startsAt: new Date(form.startsAt).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        ...(event ? {} : { seatsAvailable: Number(form.seatsAvailable) }),
      });
    } catch (err) {
      if (err instanceof ApiError) {
        setErrors(Object.fromEntries((err.details ?? []).map((d) => [d.field, d.message])));
        setError(err.details?.length ? FIX_FIELDS : err.message);
      } else {
        setError('Could not save the event');
      }
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Event code" htmlFor="code" error={errors.code}>
          <input
            id="code"
            className={`${inputClass} uppercase`}
            placeholder="COLDPLAY-27"
            value={form.code}
            onChange={set('code')}
          />
        </Field>
        <Field label="Category" htmlFor="category" error={errors.category}>
          <select
            id="category"
            className={`${inputClass} capitalize`}
            value={form.category}
            onChange={set('category')}
          >
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Name" htmlFor="name" error={errors.name}>
        <input id="name" className={inputClass} value={form.name} onChange={set('name')} />
      </Field>
      <Field label="Venue" htmlFor="venue" error={errors.venue}>
        <input id="venue" className={inputClass} value={form.venue} onChange={set('venue')} />
      </Field>
      <Field label="Description (optional)" htmlFor="description" error={errors.description}>
        <textarea
          id="description"
          rows={2}
          className={inputClass}
          value={form.description}
          onChange={set('description')}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date & time" htmlFor="startsAt" error={errors.startsAt}>
          <input
            id="startsAt"
            type="datetime-local"
            className={inputClass}
            value={form.startsAt}
            onChange={set('startsAt')}
          />
        </Field>
        <Field label="Ticket price (₹)" htmlFor="ticketPrice" error={errors.ticketPrice}>
          <input
            id="ticketPrice"
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={form.ticketPrice}
            onChange={set('ticketPrice')}
          />
        </Field>
        {!event && (
          <Field label="Seats" htmlFor="seatsAvailable" error={errors.seatsAvailable}>
            <input
              id="seatsAvailable"
              type="number"
              min={0}
              step={1}
              className={inputClass}
              value={form.seatsAvailable}
              onChange={set('seatsAvailable')}
            />
          </Field>
        )}
      </div>
      <ErrorMessage>{error}</ErrorMessage>
      <div className="flex justify-end gap-3 pt-2">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : event ? 'Save changes' : 'Create event'}
        </Button>
      </div>
    </form>
  );
}
