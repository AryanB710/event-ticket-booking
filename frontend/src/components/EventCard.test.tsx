import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { TicketEvent } from '../api/types';
import { EventCard } from './EventCard';

const now = new Date('2027-02-01T00:00:00.000Z');

const event = (overrides: Partial<TicketEvent> = {}): TicketEvent => ({
  id: 7,
  code: 'COLDPLAY',
  name: 'Coldplay Live',
  venue: 'DY Patil Stadium, Mumbai',
  category: 'concert',
  description: 'Music of the Spheres tour',
  startsAt: '2027-02-20T14:30:00.000Z',
  ticketPrice: 4500,
  seatsAvailable: 120,
  ...overrides,
});

describe('EventCard', () => {
  it('shows the event details', () => {
    render(<EventCard event={event()} now={now} onBook={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Coldplay Live' })).toBeInTheDocument();
    expect(screen.getByText('DY Patil Stadium, Mumbai')).toBeInTheDocument();
    expect(screen.getByText('₹4,500')).toBeInTheDocument();
    expect(screen.getByText('concert')).toBeInTheDocument();
    expect(screen.getByText('120 seats left')).toBeInTheDocument();
  });

  it('calls onBook with the event when Book is clicked', async () => {
    const onBook = vi.fn();
    const e = event();
    render(<EventCard event={e} now={now} onBook={onBook} />);

    await userEvent.click(screen.getByRole('button', { name: 'Book' }));

    expect(onBook).toHaveBeenCalledWith(e);
  });

  it('disables booking when the event is sold out', () => {
    render(<EventCard event={event({ seatsAvailable: 0 })} now={now} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('disables booking once the event has started', () => {
    render(
      <EventCard
        event={event({ startsAt: '2027-01-31T10:00:00.000Z' })}
        now={now}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Already started' })).toBeDisabled();
  });
});
