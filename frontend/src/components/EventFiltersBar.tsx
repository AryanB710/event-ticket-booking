import { useState, type FormEvent } from 'react';
import { EVENT_CATEGORIES, type EventFilters } from '../api/types';
import { Button, inputClass } from './ui';

interface Props {
  onSearch: (filters: EventFilters) => void;
}

const EMPTY: EventFilters = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export function EventFiltersBar({ onSearch }: Props) {
  const [filters, setFilters] = useState<EventFilters>(EMPTY);
  const [showMore, setShowMore] = useState(false);

  const set = (key: keyof EventFilters) => (e: { target: { value: string } }) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch(filters);
  }

  function reset() {
    setFilters(EMPTY);
    onSearch(EMPTY);
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="grid gap-3 sm:grid-cols-[2fr_1.5fr_1fr_auto]">
        <input
          aria-label="Event name"
          placeholder="Search events…"
          className={inputClass}
          value={filters.name}
          onChange={set('name')}
        />
        <input
          aria-label="Venue"
          placeholder="Venue or city"
          className={inputClass}
          value={filters.venue}
          onChange={set('venue')}
        />
        <select
          aria-label="Category"
          className={`${inputClass} capitalize`}
          value={filters.category}
          onChange={set('category')}
        >
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <Button type="submit">Search</Button>
      </div>

      {showMore && (
        <div className="mt-3 grid gap-3 sm:grid-cols-4">
          <label className="text-xs font-medium text-slate-600">
            From
            <input
              type="date"
              className={`${inputClass} mt-1`}
              value={filters.from}
              onChange={set('from')}
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            To
            <input
              type="date"
              className={`${inputClass} mt-1`}
              value={filters.to}
              onChange={set('to')}
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Min price (₹)
            <input
              type="number"
              min={0}
              className={`${inputClass} mt-1`}
              value={filters.minPrice}
              onChange={set('minPrice')}
            />
          </label>
          <label className="text-xs font-medium text-slate-600">
            Max price (₹)
            <input
              type="number"
              min={0}
              className={`${inputClass} mt-1`}
              value={filters.maxPrice}
              onChange={set('maxPrice')}
            />
          </label>
        </div>
      )}

      <div className="mt-3 flex gap-4 text-sm">
        <button
          type="button"
          className="font-medium text-brand-600 hover:underline"
          onClick={() => setShowMore((s) => !s)}
        >
          {showMore ? 'Fewer filters' : 'Dates & price'}
        </button>
        <button type="button" className="text-slate-500 hover:underline" onClick={reset}>
          Clear filters
        </button>
      </div>
    </form>
  );
}
