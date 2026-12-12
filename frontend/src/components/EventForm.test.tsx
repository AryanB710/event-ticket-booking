import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventForm } from './EventForm';

describe('EventForm', () => {
  it('asks for a date and a price instead of sending empty values', async () => {
    const onSubmit = vi.fn();
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Create event' }));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText('Pick a date and time')).toBeInTheDocument();
    expect(screen.getByText('Enter a ticket price')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Please fix the highlighted fields');
  });

  it('submits the entered values for a new event', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<EventForm onSubmit={onSubmit} onCancel={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Event code'), 'jazz-1');
    await userEvent.type(screen.getByLabelText('Name'), 'Jazz Night');
    await userEvent.type(screen.getByLabelText('Venue'), 'Blue Frog, Pune');
    await userEvent.type(screen.getByLabelText('Date & time'), '2027-03-01T19:30');
    await userEvent.type(screen.getByLabelText('Ticket price (₹)'), '799.5');
    await userEvent.click(screen.getByRole('button', { name: 'Create event' }));

    expect(onSubmit).toHaveBeenCalledWith({
      code: 'jazz-1',
      name: 'Jazz Night',
      venue: 'Blue Frog, Pune',
      category: 'concert',
      description: null,
      startsAt: new Date('2027-03-01T19:30').toISOString(),
      ticketPrice: 799.5,
      seatsAvailable: 100,
    });
  });
});
