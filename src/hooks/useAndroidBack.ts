import { useEffect, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App } from '@capacitor/app';
import { attachAndroidBack } from '../lib/androidBack';

export function useAndroidBack(goBack: () => boolean) {
  const current = useRef(goBack);
  current.current = goBack;

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;
    return attachAndroidBack(App, () => current.current());
  }, []);
}
