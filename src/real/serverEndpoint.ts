export const SERVER_URL_KEY = 'a-temps-server-url-v1';
export function validateServerUrl(value: string): string {
  const text = value.trim();
  if (!/^https?:\/\//i.test(text)) throw new Error('Indica http:// o https:// i l’adreça del teu ordinador.');
  const url = new URL(text);
  if (url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) throw new Error('L’adreça no pot contenir credencials, rutes ni paràmetres.');
  const host = url.hostname.toLowerCase();
  const parts = host.split('.').map(Number);
  const ipv4 = parts.length === 4 && parts.every(n => Number.isInteger(n) && n >= 0 && n <= 255);
  const privateIp = ipv4 && (parts[0] === 10 || parts[0] === 127 || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) || (parts[0] === 192 && parts[1] === 168));
  if (url.protocol === 'http:' && !(privateIp || host === 'localhost' || /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.local$/.test(host))) throw new Error('HTTP només es permet a la xarxa local. Fes servir la IP privada del teu ordinador.');
  if (host === '0.0.0.0' || !host) throw new Error('Indica l’adreça del teu ordinador.');
  return url.origin;
}
export function readServerUrl(storage?: Pick<Storage, 'getItem'>): string {
  try { const value = storage?.getItem(SERVER_URL_KEY); return value ? validateServerUrl(value) : ''; } catch { return ''; }
}
export function saveServerUrl(value: string, storage: Pick<Storage, 'setItem'>): string {
  const url = validateServerUrl(value); storage.setItem(SERVER_URL_KEY, url); return url;
}
