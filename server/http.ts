export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}
export async function fetchJson(url: string, timeout = 12000): Promise<unknown> {
  const response = await fetch(url, { signal: AbortSignal.timeout(timeout), headers: { Accept: 'application/json' } });
  if (!response.ok) throw new HttpError(503, 'UPSTREAM_UNAVAILABLE', 'El proveïdor no està disponible temporalment.');
  return response.json();
}
