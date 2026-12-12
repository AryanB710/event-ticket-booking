import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, ApiError, setUnauthorizedHandler, tokenStore } from './client';

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('apiRequest', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it('sends the stored token and JSON body', async () => {
    tokenStore.set('abc');
    fetchMock.mockResolvedValue(jsonResponse(201, { ok: true }));

    await apiRequest('/events/1/book', { method: 'POST', body: { tickets: 2 } });

    expect(fetchMock).toHaveBeenCalledWith('/api/events/1/book', {
      method: 'POST',
      headers: { Authorization: 'Bearer abc', 'Content-Type': 'application/json' },
      body: '{"tickets":2}',
    });
  });

  it('sends extra headers such as an idempotency key', async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, {}));

    await apiRequest('/events/1/book', {
      method: 'POST',
      body: { tickets: 1 },
      headers: { 'Idempotency-Key': 'k-1' },
    });

    expect(fetchMock.mock.calls[0]?.[1].headers).toMatchObject({ 'Idempotency-Key': 'k-1' });
  });

  it('drops empty query parameters', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, {}));

    await apiRequest('/events/search', { query: { name: 'jazz', venue: '', category: undefined } });

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/events/search?name=jazz');
  });

  it('turns API errors into ApiError with code and field details', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Request is invalid',
          details: [{ field: 'tickets', message: 'tickets must be at least 1' }],
        },
      }),
    );

    const error = await apiRequest('/x').catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({
      status: 400,
      code: 'VALIDATION_ERROR',
      details: [{ field: 'tickets', message: 'tickets must be at least 1' }],
    });
  });

  it('calls the unauthorized handler when a logged-in request gets 401', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    tokenStore.set('expired');
    fetchMock.mockResolvedValue(
      jsonResponse(401, { error: { code: 'UNAUTHORIZED', message: 'x' } }),
    );

    await apiRequest('/bookings/me').catch(() => {});

    expect(onUnauthorized).toHaveBeenCalled();
  });

  it('reports network failures clearly', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(apiRequest('/events')).rejects.toMatchObject({ code: 'NETWORK_ERROR' });
  });

  it('returns undefined for 204 responses', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(apiRequest('/events/1', { method: 'DELETE' })).resolves.toBeUndefined();
  });
});
