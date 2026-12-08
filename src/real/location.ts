import type { Place } from '../../shared/types';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';

export async function locate(): Promise<Place> {
  if (Capacitor.isNativePlatform()) {
    try {
      let permissions = await Geolocation.checkPermissions();
      if (permissions.location !== 'granted' && permissions.coarseLocation !== 'granted') {
        permissions = await Geolocation.requestPermissions({ permissions: ['location'] });
      }
      if (permissions.location !== 'granted' && permissions.coarseLocation !== 'granted') {
        throw new Error('No s’ha autoritzat la ubicació. Pots escriure l’origen al cercador.');
      }
      const position = await Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
      return { id: `location:${position.coords.latitude}:${position.coords.longitude}`, name: 'Ubicació actual', lat: position.coords.latitude, lon: position.coords.longitude, source: 'Ubicació del dispositiu' };
    } catch (error) {
      if (error instanceof Error && error.message.startsWith('No s’ha autoritzat')) throw error;
      throw new Error('No s’ha pogut obtenir la ubicació o el permís està desactivat. Pots escriure l’origen al cercador.');
    }
  }
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) { reject(new Error('Aquest dispositiu no permet consultar la ubicació. Escriu l’origen al cercador.')); return; }
    navigator.geolocation.getCurrentPosition(position => resolve({
      id: `location:${position.coords.latitude}:${position.coords.longitude}`,
      name: 'Ubicació actual', lat: position.coords.latitude, lon: position.coords.longitude,
      source: 'Ubicació del dispositiu',
    }), error => reject(new Error(error.code === 1
      ? 'No s’ha autoritzat la ubicació. Pots escriure l’origen al cercador.'
      : 'No s’ha pogut obtenir la ubicació. Pots escriure l’origen al cercador.')),
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 });
  });
}
