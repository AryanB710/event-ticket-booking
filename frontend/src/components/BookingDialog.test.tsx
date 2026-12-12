import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../api/client';
import type { TicketEvent } from '../api/types';
import { BookingDialog } from './BookingDialog';

const event: TicketEvent = {
  id: 7,
  code: 'HAMLET',
  name: 'Hamlet',
  venue: 'Prithvi Theatre',
  category: 'theatre',
  description: null,
  startsAt: '2027-02-20T14:30:00.000Z',
  ticketPrice: 650.5,
  seatsAvailable: 3,
};

const renderDialog = (onConfirm = vi.fn().mockResolvedValue(undefined)) => {
  const onClose = vi.fn();
  render(<BookingDialog event={event} onConfirm={onConfirm} onClose={onClose} />);
  return { onConfirm, onClose };
};

describe('BookingDialog', () => {
  it('starts at one ticket and shows the total', () => {
    renderDialog();

    expect(screen.getByLabelText('Number of tickets')).toHaveTextContent('1');
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹650.50');
  });

  it('updates the total as tickets are added', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));

    expect(screen.getByLabelText('Number of tickets')).toHaveTextContent('2');
    expect(screen.getByTestId('booking-total')).toHaveTextContent('₹1,301');
  });

  it('does not allow more tickets than seats left or fewer than one', async () => {
    renderDialog();
    const add = screen.getByRole('button', { name: 'Add a ticket' });
    const remove = screen.getByRole('button', { name: 'Remove a ticket' });

    expect(remove).toBeDisabled();
    await userEvent.click(add);
    await userEvent.click(add);

    expect(screen.getByLabelText('Number of tickets')).toHaveTextContent('3');
    expect(add).toBeDisabled();
  });

  it('confirms with the chosen number of tickets', async () => {
    const { onConfirm } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(onConfirm).toHaveBeenCalledWith(2, expect.any(String));
  });

  it('retries with the same idempotency key, so a lost response cannot book twice', async () => {
    const onConfirm = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server'))
      .mockResolvedValueOnce(undefined);
    renderDialog(onConfirm);
    const confirmButton = screen.getByRole('button', { name: /confirm booking/i });

    await userEvent.click(confirmButton);
    await screen.findByRole('alert');
    await userEvent.click(confirmButton);

    const [first, retry] = onConfirm.mock.calls.map((call) => call[1]);
    expect(first).toBeTruthy();
    expect(retry).toBe(first);
  });

  it('uses a new key when the ticket count changes, since that is a different booking', async () => {
    const onConfirm = vi
      .fn()
      .mockRejectedValueOnce(new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server'))
      .mockResolvedValueOnce(undefined);
    renderDialog(onConfirm);

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));
    await screen.findByRole('alert');
    await userEvent.click(screen.getByRole('button', { name: 'Add a ticket' }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    const [first, second] = onConfirm.mock.calls.map((call) => call[1]);
    expect(second).not.toBe(first);
  });

  it('shows the error from the server when booking fails', async () => {
    renderDialog(
      vi.fn().mockRejectedValue(new ApiError(409, 'SOLD_OUT', 'This event is sold out')),
    );

    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This event is sold out');
  });

  it('closes on Cancel', async () => {
    const { onClose } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(onClose).toHaveBeenCalled();
  });
});
