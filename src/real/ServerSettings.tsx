import { useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { serverBase, errorMessage } from './api';
import { saveServerUrl, validateServerUrl } from './serverEndpoint';
export default function ServerSettings() {
  const [value, setValue] = useState(serverBase);
  const [message, setMessage] = useState('');
  const [checking, setChecking] = useState(false);
  async function check() {
    setChecking(true); setMessage('Comprovant connexió…');
    try {
      const url = validateServerUrl(value);
      const response = await fetch(url + '/api/health', { signal: AbortSignal.timeout(8000), credentials: 'omit', redirect: 'error' });
      if (!response.ok) throw new Error('El servidor no respon correctament.');
      const data = await response.json();
      if (!data.coverage || !data.planner) throw new Error('Aquesta adreça no correspon a un servidor A temps.');
      setMessage(data.planner.state === 'fresh' ? 'Connexió correcta. El planificador està disponible.' : 'Servidor connectat, però OpenTripPlanner no està disponible.');
    } catch { setMessage('No s’ha pogut connectar. Revisa l’adreça, la mateixa Wi-Fi i que Node/OTP estiguin iniciats.'); }
    finally { setChecking(false); }
  }
  function save() {
    try { saveServerUrl(value, localStorage); window.location.reload(); }
    catch (error) { setMessage(errorMessage(error)); }
  }
  return <details className="server-settings" open={Capacitor.isNativePlatform() && !serverBase() ? true : undefined}>
    <summary>Servidor local</summary>
    <p>Connecta el mòbil al teu ordinador, encès i a la mateixa Wi-Fi.</p>
    <label htmlFor="server-url">Adreça del servidor</label>
    <input id="server-url" type="url" inputMode="url" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder="http://IP_DEL_PC:3001" value={value} onChange={event => { setValue(event.target.value); setMessage(''); }}/>
    <div className="real-actions"><button className="secondary" disabled={checking} onClick={check}>Comprovar connexió</button><button className="primary" disabled={checking} onClick={save}>Desar servidor</button></div>
    <p role="status">{message || 'L’adreça només es desa en aquest dispositiu. Al desar es reinicia la vista.'}</p>
  </details>;
}
