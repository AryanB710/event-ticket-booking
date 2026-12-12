/** Abstraction over "now" so time-dependent rules can be tested. */
export interface Clock {
  now(): Date;
}

export const systemClock: Clock = {
  now: () => new Date(),
};
