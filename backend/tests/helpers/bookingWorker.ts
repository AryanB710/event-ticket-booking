/**
 * Child process for the multi-process race test. It opens its own connection to
 * the shared database file, waits for 'go', then tries to book one ticket at a
 * time and reports every outcome back to the parent.
 */
import { BookingRepository } from '../../src/bookings/bookingRepository';
import { BookingService } from '../../src/bookings/bookingService';
import { openDatabase, writeTransaction } from '../../src/db/database';
import { EventRepository } from '../../src/events/eventRepository';
import { AppError } from '../../src/shared/errors';
import { systemClock } from '../../src/shared/clock';

const [dbPath, eventId, userId, attempts] = process.argv.slice(2);
const db = openDatabase(dbPath!);
const events = new EventRepository(db);
const bookings = new BookingService(
  new BookingRepository(db),
  events,
  systemClock,
  writeTransaction(db),
);

process.on('message', () => {
  const outcomes: string[] = [];
  for (let i = 0; i < Number(attempts); i++) {
    try {
      bookings.book(Number(userId), Number(eventId), 1);
      outcomes.push('ok');
    } catch (error) {
      outcomes.push(
        error instanceof AppError ? error.code : `UNEXPECTED: ${(error as Error).message}`,
      );
    }
  }
  db.close();
  process.send!(outcomes, () => process.exit(0));
});
process.send!('ready');
