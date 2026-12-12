import type { Event } from '../events/event';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
  /** Computed: confirmed and the event has not started yet. */
  canCancel: boolean;
  event: Pick<Event, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>;
}

/** A booking as stored, before the time-dependent `canCancel` flag is added. */
export interface BookingRecord extends Omit<Booking, 'canCancel'> {
  userId: number;
}
