import { Capacitor } from '@capacitor/core';
import { readServerUrl } from './serverEndpoint';
export class ApiError extends Error {
  constructor(message: string, public code = 'NETWORK_ERROR') { super(message); }
}

const env = (import.meta as ImportMeta & { env?: Record<string, string> }).env;
const base = (env?.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
export function serverBase() {
  try { return readServerUrl(localStorage) || base; } catch { return base; }
}
// A public channel requires an explicitly approved HTTPS deployment, not just an IP or a local proxy.
export const localBetaBuild = env?.VITE_RELEASE_CHANNEL !== 'public' || !base.startsWith('https://');

export async function api<T>(path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const endpoint = serverBase();
  if (!endpoint && Capacitor.isNativePlatform()) throw new ApiError('Configura el servidor del teu ordinador a Servidor local.', 'SERVER_NOT_CONFIGURED');
  const timeout = new AbortController();
  const abort = () => timeout.abort(signal?.reason);
  signal?.addEventListener('abort', abort, { once: true });
  if (signal?.aborted) abort();
  const timer = setTimeout(() => timeout.abort(), 20000);
  try {
    const response = await fetch(`${endpoint}${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? { Accept: 'application/json' } : { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body), signal: timeout.signal,
    });
    const data = await response.json().catch(() => { throw new ApiError('El servei no ha retornat una resposta vàlida.', 'INVALID_RESPONSE'); });
    if (!response.ok) throw new ApiError(data?.error?.message ?? 'No s’ha pogut completar la consulta.', data?.error?.code ?? 'SERVICE_ERROR');
    return data as T;
  } catch (error) {
    if (signal?.aborted) throw new DOMException('Consulta cancel·lada', 'AbortError');
    if (error instanceof ApiError) throw error;
    throw new ApiError(timeout.signal.aborted ? 'La consulta ha trigat massa. Torna-ho a provar.' : 'No s’ha pogut connectar amb el servei. Comprova la connexió i torna-ho a provar.');
  } finally {
    clearTimeout(timer); signal?.removeEventListener('abort', abort);
  }
}

export function errorMessage(error: unknown) { return error instanceof Error ? error.message : 'S’ha produït un error inesperat.'; }
export function safeSource(value?: string) {
  try { const url = new URL(value ?? ''); return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null; }
  catch { return null; }
}
